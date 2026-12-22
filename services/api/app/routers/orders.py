"""Comprar: pedido, pago con QR, código de entrega, devolución y calificación.
What each step does to the money is in app/domain/order_flow.py."""

import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from app.domain import order_flow, rules
from app.domain.accounts import public_of
from app.domain.money import calculate_order_amounts
from app.requests import Request
from app.routers.chat import find_or_start
from app.security import active_user, current_user
from app.store import contains_contact_info, locked, new_id, now_label, store

router = APIRouter(prefix="/api/orders", tags=["orders"])


class CreateOrderRequest(Request):
    product_id: str


class DeliveryCodeRequest(Request):
    code: str = Field(..., min_length=1, max_length=12)


class RateRequest(Request):
    stars: int = Field(..., ge=1, le=5)
    comment: str = Field(default="", max_length=300)


def order_view(order: dict, me: str) -> dict:
    """Each side sees its own part: only the buyer gets the delivery code, and nobody
    sees how the money is kept (that is for the team's panel)."""
    role = "buyer" if me == order["buyer_handle"] else "seller"
    hidden = ("settlement", "pending", "code_wrong_tries", "buyer_id", "seller_id", "ratings", "tuti_earns_bob")
    return {k: v for k, v in order.items() if k not in hidden} | {
        "role": role,
        "delivery_code": order["delivery_code"] if role == "buyer" and order["state"] == order_flow.HELD else None,
        "counterpart": public_of(order["seller_handle"] if role == "buyer" else order["buyer_handle"]),
        "rated": role in order["ratings"],
        "can_cancel_late": order["state"] == order_flow.HELD
        and time.time() > order["handover_deadline_ts"] + order_flow.CLOCK_MARGIN,
    }


def _mine(order_id: str, me: str, role: str | None = None) -> dict:
    o = store.get_order(order_id)
    if not o or me not in (o["buyer_handle"], o["seller_handle"]):
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if role and me != o[f"{role}_handle"]:
        raise HTTPException(status_code=403, detail="Este paso lo hace la otra persona.")
    return o


def _answer(order: dict, me: str) -> dict:
    with store.lock:
        return {"order": order_view(order, me)}


@router.get("")
@locked
def list_orders(role: str = "buyer", me: str = Depends(current_user)) -> dict:
    key = "seller_handle" if role == "seller" else "buyer_handle"
    rows = [o for o in store.data["orders"] if o[key] == me]
    if role == "seller":  # before paying there is no sale yet
        rows = [o for o in rows if o["state"] not in (order_flow.WAITING, order_flow.CANCELLED, order_flow.EXPIRED)]
    return {"orders": [order_view(o, me) for o in rows]}


@router.get("/{order_id}")
@locked
def get_order(order_id: str, me: str = Depends(current_user)) -> dict:
    return {"order": order_view(_mine(order_id, me), me)}


@router.post("")
@locked
def create_order(payload: CreateOrderRequest, me: str = Depends(active_user)) -> dict:
    p = store.get_product(payload.product_id)
    if not p or p["status"] in ("Eliminado", "Retirado", "Pausado"):
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if p["seller_handle"] == me:
        raise HTTPException(status_code=400, detail="No puedes comprar tu propio producto.")
    waiting = next((o for o in store.data["orders"]
                    if o["product_id"] == p["id"] and o["buyer_handle"] == me and o["state"] == order_flow.WAITING), None)
    if waiting:
        return {"order": order_view(waiting, me)}  # went back and tapped Buy again
    for_me = p["status"] == "Reservado" and p.get("reserved_for") == me
    if p["status"] != "Activo" and not for_me:
        raise HTTPException(status_code=409, detail="Este producto ya no está disponible.")

    # The price never comes from the app: it is the listed one, or the offer the seller accepted.
    amounts = calculate_order_amounts(p["reserved_price_bob"] if for_me else p["price_bob"])
    now = int(time.time())
    order = {
        "id": new_id("TT-"), "product_id": p["id"], "product_title": p["title"], "product_image": p["images"][0],
        "buyer_handle": me, "seller_handle": p["seller_handle"],
        "buyer_id": store.get_user(me)["id"], "seller_id": store.get_user(p["seller_handle"])["id"],
        "thread_id": find_or_start(p, me)["id"],
        "listed_price_bob": p["price_bob"], "agreed_price_bob": amounts["price_bob"], "shipping_bob": 0.0,
        "buyer_fee_bob": amounts["buyer_fee_bob"], "seller_fee_bob": amounts["seller_fee_bob"],
        "buyer_paid_bob": amounts["buyer_pays_bob"], "seller_gets_bob": amounts["seller_gets_bob"],
        "tuti_earns_bob": amounts["tuti_earns_bob"],
        "zone": p["zone"], "delivery_code": None, "created_at": now_label(), "created_ts": now,
        "qr_expires_ts": now + rules.QR_VALID_MINUTES * 60, "ratings": {},
        "state": order_flow.WAITING, "history": [{"state": order_flow.WAITING, "at": now_label()}],
    }
    order["qr_payload"] = f"TUTI-PRUEBA|{order['id']}|{order['buyer_paid_bob']:.2f}|BOB"
    p["status"] = "Reservado"
    store.data["orders"].insert(0, order)
    store.save()
    return {"order": order_view(order, me)}


@router.post("/{order_id}/test-payment")
def test_payment(order_id: str, me: str = Depends(current_user)) -> dict:
    """Stands in for the bank's notice that the QR was paid, until a bank is connected.
    The money it puts in the protected payment is test money."""
    with store.lock:
        o = _mine(order_id, me, "buyer")
        if o["state"] == order_flow.WAITING and time.time() > o["qr_expires_ts"]:
            raise HTTPException(status_code=409, detail="Este QR venció. No se hizo ningún cobro.")
    return _answer(order_flow.pay(order_id), me)


@router.post("/{order_id}/cancel")
def cancel(order_id: str, me: str = Depends(current_user)) -> dict:
    """Buyer: before paying, or after the seller missed the deadline."""
    with store.lock:
        unpaid = _mine(order_id, me, "buyer")["state"] == order_flow.WAITING
    return _answer(order_flow.cancel_unpaid(order_id) if unpaid else order_flow.cancel_late(order_id), me)


@router.post("/{order_id}/delivery-code")
def delivery_code(order_id: str, payload: DeliveryCodeRequest, me: str = Depends(current_user)) -> dict:
    with store.lock:
        _mine(order_id, me, "seller")
    return _answer(order_flow.release_with_code(order_id, payload.code), me)


@router.post("/{order_id}/confirm")
def confirm(order_id: str, me: str = Depends(current_user)) -> dict:
    """Buyer pays the seller without the code: it got locked, or the claim was sorted out."""
    with store.lock:
        _mine(order_id, me, "buyer")
    return _answer(order_flow.release_by_buyer(order_id), me)


@router.post("/{order_id}/refund")
def refund(order_id: str, me: str = Depends(current_user)) -> dict:
    """Seller gives the money back: cannot sell, or accepts the claim."""
    with store.lock:
        _mine(order_id, me, "seller")
    return _answer(order_flow.refund_by_seller(order_id), me)


@router.post("/{order_id}/rate")
@locked
def rate(order_id: str, payload: RateRequest, me: str = Depends(current_user)) -> dict:
    o = _mine(order_id, me)
    if o["state"] != order_flow.RELEASED:
        raise HTTPException(status_code=409, detail="Solo puedes calificar pedidos terminados.")
    role = "buyer" if me == o["buyer_handle"] else "seller"
    if role in o["ratings"]:
        raise HTTPException(status_code=409, detail="Ya calificaste este pedido.")
    comment = payload.comment.strip()
    if contains_contact_info(comment):
        raise HTTPException(status_code=400, detail="Por seguridad, no escribas teléfonos, enlaces ni correos.")
    o["ratings"][role] = {"stars": payload.stars, "comment": comment}
    other = store.get_user(o["seller_handle"] if role == "buyer" else o["buyer_handle"])
    other["ratings"].insert(0, {"stars": payload.stars, "comment": comment, "by": me, "at": now_label()})
    store.notify(other["handle"], "rating", "Te calificaron", f"{payload.stars} de 5 por {o['product_title']}.", "/perfil")
    store.save()
    return {"order": order_view(o, me)}
