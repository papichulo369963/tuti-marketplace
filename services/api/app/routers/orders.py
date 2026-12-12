"""Rutas de checkout, QR Simple automático, pedidos, despacho y entrega."""

import secrets
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.domain import rules
from app.domain.money import calculate_order_amounts, format_bs_exact
from app.domain.settlement import SettlementRefused, settlement_adapter
from app.store import now_label, store

router = APIRouter(prefix="/api/orders", tags=["orders"])


class CreateOrderRequest(BaseModel):
    product_id: str
    delivery_type: str = Field(..., pattern="^(en_mano|envio)$")
    agreed_price_bob: float | None = None
    address_text: str | None = None
    meeting_note: str | None = None


class DispatchRequest(BaseModel):
    photo_url: str = "/products/p2.svg"
    courier_note: str = ""


class VerifyDeliveryCodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=12)


class RateOrderRequest(BaseModel):
    stars: int = Field(..., ge=1, le=5)
    tags: list[str] = []
    comment: str = Field(default="", max_length=300)


class CancelOrderRequest(BaseModel):
    reason: str = "Acuerdo antes del despacho"


@router.get("")
def list_orders(role: str = "Compras", status: str = "Activos") -> dict:
    user_handle = store.get_current_user()["handle"]
    orders = store.data.get("orders", [])
    if role == "Ventas":
        orders = [o for o in orders if o["seller_handle"] == user_handle]
    else:
        orders = [o for o in orders if o["buyer_handle"] == user_handle]

    if status == "Activos":
        orders = [o for o in orders if o["state"] in ("Esperando pago", "Pagado (retenido)", "Despachado", "Entregado")]
    elif status == "Por calificar":
        orders = [
            o for o in orders
            if o["state"] == "Liberado"
            and ((role == "Compras" and not o.get("buyer_rated")) or (role == "Ventas" and not o.get("seller_rated")))
        ]
    elif status == "En reclamo":
        orders = [o for o in orders if o["state"] == "En reclamo"]
    elif status == "Finalizados":
        orders = [o for o in orders if o["state"] in ("Liberado", "Cancelado", "Expirado", "Devuelto", "Reembolso parcial")]

    return {"orders": orders}


@router.get("/{order_id}")
def get_order(order_id: str) -> dict:
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    buyer = store.get_user(o["buyer_handle"]) or {"handle": o["buyer_handle"], "name": o["buyer_handle"]}
    seller = store.get_user(o["seller_handle"]) or {"handle": o["seller_handle"], "name": o["seller_handle"]}
    return {"order": o, "buyer": buyer, "seller": seller}


@router.post("")
def create_order(payload: CreateOrderRequest) -> dict:
    p = store.get_product(payload.product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if p["status"] == "Vendido":
        raise HTTPException(status_code=400, detail="Este producto ya fue vendido.")
    if p["seller_handle"] == store.get_current_user()["handle"]:
        raise HTTPException(status_code=400, detail="No puedes comprar tu propio producto.")

    price = payload.agreed_price_bob if payload.agreed_price_bob is not None else p["price_bob"]
    shipping = p.get("shipping_bob", 0) if payload.delivery_type == "envio" else 0
    amounts = calculate_order_amounts(price, shipping)

    order_num = 1048 + len(store.data.get("orders", []))
    order_id = f"#TT-{order_num}"
    buyer_handle = store.get_current_user()["handle"]
    delivery_label = (
        f"Entrega en mano · {p['zone']}"
        if payload.delivery_type == "en_mano"
        else f"Envío del vendedor · {payload.address_text or 'Santa Cruz'}"
    )
    new_order = {
        "id": order_id,
        "product_id": p["id"],
        "product_title": p["title"],
        "product_image": p["images"][0],
        "buyer_handle": buyer_handle,
        "seller_handle": p["seller_handle"],
        "listed_price_bob": p["price_bob"],
        "agreed_price_bob": amounts["price_bob"],
        "from_offer": payload.agreed_price_bob is not None and payload.agreed_price_bob < p["price_bob"],
        "delivery_type": payload.delivery_type,
        "delivery_label": delivery_label,
        "shipping_bob": amounts["shipping_bob"],
        "buyer_fee_bob": amounts["buyer_fee_bob"],
        "seller_fee_bob": amounts["seller_fee_bob"],
        "buyer_paid_bob": amounts["buyer_pays_bob"],
        "seller_gets_bob": amounts["seller_gets_bob"],
        "tuti_earns_bob": amounts["tuti_earns_bob"],
        "state": "Esperando pago",
        "wallet_state": None,
        "delivery_code": None,
        "created_at": now_label(),
        "deadline_label": f"QR válido por {rules.QR_VALID_MINUTES} minutos",
        "buyer_rated": False,
        "seller_rated": False,
        "qr_payload": f"TUTI|QR|{order_id}|{amounts['buyer_pays_bob']:.2f}|BOB",
        "timeline": [
            {"step": "Esperando pago", "at": now_label(), "done": True},
            {"step": "Pagado (retenido)", "at": "Pendiente", "done": False},
            {"step": "Despachado", "at": "Pendiente", "done": False},
            {"step": "Entregado", "at": "Pendiente", "done": False},
            {"step": "Liberado", "at": "Pendiente", "done": False},
        ],
    }
    p["status"] = "Reservado"
    store.data["orders"].insert(0, new_order)
    store.save()
    return {"ok": True, "order": new_order}


def new_delivery_code() -> str:
    return f"{secrets.randbelow(10 ** rules.DELIVERY_CODE_DIGITS):0{rules.DELIVERY_CODE_DIGITS}d}"


@router.post("/{order_id}/simulate-qr-webhook")
def simulate_qr_webhook(order_id: str) -> dict:
    """Webhook bancario automático (D2): confirma pago QR sin botón manual 'Ya pagué'."""
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if o["state"] != "Esperando pago":
        return {"ok": True, "order": o}

    receipt = settlement_adapter.lock_funds(o["id"], o["buyer_paid_bob"], order=o)
    o["state"] = "Pagado (retenido)"
    o["wallet_state"] = "Retenido"
    o["settlement"] = {
        "vault_id": receipt["vault_id"],
        "network": receipt["network"],
        "status": receipt["status"],
        "tx_lock": receipt["tx_id"],
    }
    if o["delivery_type"] == "en_mano":
        o["delivery_code"] = new_delivery_code()
        o["deadline_label"] = f"Coordinar entrega en mano ({rules.SELLER_HANDOVER_DAYS} días)"
    else:
        o["deadline_label"] = "El vendedor tiene 48 h para despachar"

    o["timeline"][1] = {"step": "Pagado (retenido)", "at": now_label(), "done": True}
    store.add_notification(
        "payment",
        "Pago recibido",
        f"Pago recibido · {format_bs_exact(o['buyer_paid_bob'])} retenidos para {o['id']}",
        href=f"/pedidos/{o['id'].replace('#', '%23')}",
    )
    store.add_audit("Webhook QR", "Fondos retenidos", o["id"], receipt["detail"])
    store.save()
    return {"ok": True, "order": o}


@router.post("/{order_id}/expire-qr")
def expire_qr(order_id: str) -> dict:
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    o["state"] = "Expirado"
    o["deadline_label"] = "Este QR venció. No se hizo ningún cobro."
    p = store.get_product(o["product_id"])
    if p and p["status"] == "Reservado":
        p["status"] = "Activo"
    store.save()
    return {"ok": True, "order": o}


@router.post("/{order_id}/dispatch")
def dispatch_order(order_id: str, payload: DispatchRequest) -> dict:
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    o["state"] = "Despachado"
    o["dispatch_photo"] = payload.photo_url
    o["dispatch_note"] = payload.courier_note
    o["deadline_label"] = "Esperando confirmación de recepción del comprador"
    o["timeline"][2] = {"step": "Despachado", "at": now_label(), "done": True}
    store.add_notification("dispatch", "Despacho registrado", f"{o['seller_handle']} despachó {o['id']}.", href=f"/pedidos/{o['id'].replace('#', '%23')}")
    store.save()
    return {"ok": True, "order": o}


@router.post("/{order_id}/verify-delivery-code")
def verify_delivery_code(order_id: str, payload: VerifyDeliveryCodeRequest) -> dict:
    """Entrega en mano (D9): el vendedor ingresa el código del comprador y libera el pago."""
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if o.get("code_locked"):
        raise HTTPException(status_code=423, detail="El código se bloqueó por demasiados intentos. El dinero sigue guardado.")
    if o["state"] not in ("Pagado (retenido)", "Despachado", "Entregado"):
        raise HTTPException(status_code=409, detail="Este pedido no espera un código de entrega.")
    expected = (o.get("delivery_code") or "").replace(" ", "")
    provided = "".join(ch for ch in payload.code if ch.isdigit())
    if not expected or not secrets.compare_digest(provided, expected):
        o["code_wrong_tries"] = o.get("code_wrong_tries", 0) + 1
        if o["code_wrong_tries"] >= rules.DELIVERY_CODE_MAX_TRIES:
            o["code_locked"] = True
            store.add_audit("Sistema", "Código de entrega bloqueado", o["id"], f"{o['code_wrong_tries']} intentos incorrectos")
            store.save()
            raise HTTPException(status_code=423, detail="El código se bloqueó por demasiados intentos. El dinero sigue guardado.")
        store.save()
        raise HTTPException(status_code=400, detail="Código incorrecto. Pide el código al comprador después de que revise el producto.")

    return _release_order(o)


@router.post("/{order_id}/confirm-receipt")
def confirm_receipt(order_id: str) -> dict:
    """Envío del vendedor: el comprador confirma recepción con los 3 checks y libera el pago."""
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return _release_order(o)


def _release_order(o: dict) -> dict:
    seller = store.get_user(o["seller_handle"]) or {}
    bank_masked = seller.get("bank_account", {}).get("account_masked", "****4821")
    bank_name = seller.get("bank_account", {}).get("bank", "Banco Unión")
    bank_label = f"{bank_name} {bank_masked}"

    receipt = settlement_adapter.release_funds(o["id"], bank_label, o["seller_gets_bob"], order=o)
    o["state"] = "Liberado"
    o["wallet_state"] = "Transferido"
    o["transfer_id"] = f"TRF-20261204-{o['id'].lstrip('#TT-')}"
    o["transferred_at"] = now_label()
    o["deadline_label"] = f"Transferido a {bank_label}"
    o.setdefault("settlement", {}).update({"status": receipt["status"], "tx_release": receipt["tx_id"]})
    o["timeline"][3] = {"step": "Entregado", "at": now_label(), "done": True}
    o["timeline"][4] = {"step": "Liberado", "at": now_label(), "done": True}

    p = store.get_product(o["product_id"])
    if p:
        p["status"] = "Vendido"

    store.add_notification(
        "release",
        "Pago liberado",
        f"Pago liberado · {format_bs_exact(o['seller_gets_bob'])} transferidos a {bank_label}",
        href="/billetera",
    )
    store.add_audit("Sistema", "Pago liberado", o["id"], receipt["detail"])
    store.save()
    return {"ok": True, "order": o}


@router.post("/{order_id}/cancel")
def cancel_order(order_id: str, payload: CancelOrderRequest) -> dict:
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if o["state"] not in ("Esperando pago", "Pagado (retenido)"):
        raise HTTPException(status_code=400, detail="Solo puedes cancelar antes del despacho.")

    if o["state"] == "Pagado (retenido)":
        try:
            receipt = settlement_adapter.refund_funds(o["id"], o["buyer_paid_bob"], order=o)
        except SettlementRefused as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        o["wallet_state"] = "Devuelto"
        o.setdefault("settlement", {})["status"] = receipt["status"]
        store.add_audit("Comprador", "Cancelación previa al despacho", o["id"], f"{payload.reason} · {receipt['detail']}")

    o["state"] = "Cancelado"
    o["deadline_label"] = "Pedido cancelado · 100% devuelto al comprador"
    p = store.get_product(o["product_id"])
    if p and p["status"] == "Reservado":
        p["status"] = "Activo"
    store.save()
    return {"ok": True, "order": o}


@router.post("/{order_id}/rate")
def rate_order(order_id: str, payload: RateOrderRequest) -> dict:
    o = store.get_order(order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if o["state"] != "Liberado":
        raise HTTPException(status_code=400, detail="Solo puedes calificar pedidos completados.")
    user_handle = store.get_current_user()["handle"]
    if o["buyer_handle"] == user_handle:
        o["buyer_rated"] = True
    elif o["seller_handle"] == user_handle:
        o["seller_rated"] = True
    store.save()
    return {"ok": True, "order": o}
