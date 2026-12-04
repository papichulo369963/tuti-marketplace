"""Rutas de mensajería y negociación estructurada con tarjetas de oferta (Sección 6)."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.domain.money import calculate_order_amounts
from app.store import contains_contact_info, now_label, store

router = APIRouter(prefix="/api/threads", tags=["chat"])


class SendMessageRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=600)


class CreateOfferRequest(BaseModel):
    amount_bob: float = Field(..., gt=0)


class RespondOfferRequest(BaseModel):
    action: str  # "accept" | "counter" | "reject"
    counter_amount_bob: float | None = None


class StartThreadRequest(BaseModel):
    product_id: str


@router.get("")
def list_threads(tab: str = "Todos") -> dict:
    user_handle = store.get_current_user()["handle"]
    threads = store.data.get("threads", [])
    if tab == "Comprando":
        threads = [t for t in threads if t["buyer_handle"] == user_handle]
    elif tab == "Vendiendo":
        threads = [t for t in threads if t["seller_handle"] == user_handle]

    enriched = []
    for t in threads:
        last_msg = t["messages"][-1] if t["messages"] else None
        last_preview = (
            f"Oferta Bs {int(last_msg['amount_bob'])}" if last_msg and last_msg["type"] == "offer"
            else (last_msg["text"] if last_msg else "")
        )
        other_handle = t["seller_handle"] if t["buyer_handle"] == user_handle else t["buyer_handle"]
        other = store.get_user(other_handle) or {"handle": other_handle, "name": other_handle, "seller_tier": "Vendedor Nuevo"}
        enriched.append({**t, "last_preview": last_preview, "counterpart": other})
    return {"threads": enriched}


@router.post("/start")
def start_or_get_thread(payload: StartThreadRequest) -> dict:
    p = store.get_product(payload.product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    buyer_handle = store.get_current_user()["handle"]
    for t in store.data.get("threads", []):
        if t["product_id"] == p["id"] and t["buyer_handle"] == buyer_handle:
            return {"thread": t}
    new_t = {
        "id": f"th_{p['id'].lower()}_{len(store.data['threads']) + 1}",
        "product_id": p["id"],
        "product_title": p["title"],
        "product_image": p["images"][0],
        "listed_price_bob": p["price_bob"],
        "agreed_price_bob": None,
        "buyer_handle": buyer_handle,
        "seller_handle": p["seller_handle"],
        "order_id": None,
        "paid": False,
        "counteroffer_count": 0,
        "state_label": p["status"],
        "updated_at": "Ahora",
        "unread": 0,
        "messages": [],
    }
    store.data["threads"].insert(0, new_t)
    store.save()
    return {"thread": new_t}


@router.get("/{thread_id}")
def get_thread(thread_id: str) -> dict:
    t = store.get_thread(thread_id)
    if not t:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    t["unread"] = 0
    product = store.get_product(t["product_id"])
    user_handle = store.get_current_user()["handle"]
    other_handle = t["seller_handle"] if t["buyer_handle"] == user_handle else t["buyer_handle"]
    other = store.get_user(other_handle) or {"handle": other_handle, "name": other_handle}
    store.save()
    return {"thread": t, "product": product, "counterpart": other}


@router.post("/{thread_id}/messages")
def send_message(thread_id: str, payload: SendMessageRequest) -> dict:
    t = store.get_thread(thread_id)
    if not t:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    if not t.get("paid") and contains_contact_info(payload.text):
        raise HTTPException(
            status_code=400,
            detail="Por tu seguridad, los datos de contacto se comparten después del pago. Pagos fuera de TUTI no están protegidos.",
        )
    msg = {
        "id": f"m_{len(t['messages']) + 1}",
        "sender": store.get_current_user()["handle"],
        "type": "text",
        "text": payload.text.strip(),
        "at": now_label(),
    }
    t["messages"].append(msg)
    t["updated_at"] = "Ahora"
    store.save()
    return {"ok": True, "message": msg}


@router.post("/{thread_id}/offers")
def create_offer(thread_id: str, payload: CreateOfferRequest) -> dict:
    t = store.get_thread(thread_id)
    if not t:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    product = store.get_product(t["product_id"])
    if not product or not product.get("accepts_offers", True):
        raise HTTPException(status_code=400, detail="Este vendedor no acepta ofertas para este producto.")

    min_offer = product["price_bob"] * 0.5
    if payload.amount_bob < min_offer:
        raise HTTPException(status_code=400, detail=f"La oferta mínima es Bs {int(min_offer)}")
    if payload.amount_bob >= product["price_bob"]:
        raise HTTPException(status_code=400, detail="La oferta debe ser menor al precio publicado.")

    has_pending = any(m["type"] == "offer" and m["status"] == "Pendiente" for m in t["messages"])
    if has_pending:
        raise HTTPException(status_code=400, detail="Ya tienes una oferta activa para este producto.")

    offer_msg = {
        "id": f"m_{len(t['messages']) + 1}",
        "sender": store.get_current_user()["handle"],
        "type": "offer",
        "offer_id": f"of_{len(t['messages']) + 1}",
        "amount_bob": float(round(payload.amount_bob, 2)),
        "listed_price_bob": product["price_bob"],
        "status": "Pendiente",
        "is_counter": False,
        "expires_in": "24 h",
        "at": now_label(),
    }
    t["messages"].append(offer_msg)
    t["state_label"] = f"Oferta Bs {int(payload.amount_bob)} · pendiente"
    t["updated_at"] = "Ahora"
    store.save()
    amounts = calculate_order_amounts(payload.amount_bob, 0)
    return {"ok": True, "offer": offer_msg, "amounts": amounts}


@router.post("/{thread_id}/offers/{offer_id}/respond")
def respond_offer(thread_id: str, offer_id: str, payload: RespondOfferRequest) -> dict:
    t = store.get_thread(thread_id)
    if not t:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    offer_msg = next((m for m in t["messages"] if m.get("offer_id") == offer_id), None)
    if not offer_msg:
        raise HTTPException(status_code=404, detail="Oferta no encontrada")

    product = store.get_product(t["product_id"])
    if payload.action == "accept":
        offer_msg["status"] = "Aceptada"
        offer_msg["expires_in"] = "Reservado 2 h"
        t["agreed_price_bob"] = offer_msg["amount_bob"]
        t["state_label"] = f"Oferta aceptada · Bs {int(offer_msg['amount_bob'])}"
        if product:
            product["status"] = "Reservado"
    elif payload.action == "reject":
        offer_msg["status"] = "Rechazada"
        t["state_label"] = "Oferta rechazada"
    elif payload.action == "counter":
        if t.get("counteroffer_count", 0) >= 3:
            raise HTTPException(status_code=400, detail="Máximo 3 contraofertas por conversación.")
        if not payload.counter_amount_bob:
            raise HTTPException(status_code=400, detail="Indica el monto de contraoferta.")
        offer_msg["status"] = "Contraoferta"
        t["counteroffer_count"] = t.get("counteroffer_count", 0) + 1
        counter_msg = {
            "id": f"m_{len(t['messages']) + 1}",
            "sender": store.get_current_user()["handle"],
            "type": "offer",
            "offer_id": f"of_{len(t['messages']) + 1}",
            "amount_bob": float(round(payload.counter_amount_bob, 2)),
            "listed_price_bob": t["listed_price_bob"],
            "status": "Pendiente",
            "is_counter": True,
            "expires_in": "24 h",
            "at": now_label(),
        }
        t["messages"].append(counter_msg)
        t["state_label"] = f"Contraoferta Bs {int(payload.counter_amount_bob)}"
    else:
        raise HTTPException(status_code=400, detail="Acción inválida")

    store.save()
    return {"ok": True, "thread": t}
