"""Chat entre comprador y vendedor, con ofertas."""

import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from app.domain import rules
from app.domain.accounts import public_of
from app.domain.money import format_bs_card
from app.requests import Request
from app.routers.products import product_view
from app.security import active_user, current_user
from app.store import contains_contact_info, locked, new_id, now_label, store

router = APIRouter(prefix="/api/threads", tags=["chat"])


class StartThreadRequest(Request):
    product_id: str


class SendMessageRequest(Request):
    text: str = Field(..., min_length=1, max_length=600)


class OfferRequest(Request):
    amount_bob: float


class RespondOfferRequest(Request):
    action: str = Field(..., pattern="^(accept|reject)$")


def _mine(thread_id: str, me: str) -> dict:
    t = store.get_thread(thread_id)
    if not t or me not in (t["buyer_handle"], t["seller_handle"]):
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    return t


def _other(t: dict, me: str) -> str:
    return t["seller_handle"] if me == t["buyer_handle"] else t["buyer_handle"]


def _add(t: dict, me: str, message: dict) -> dict:
    row = {"id": new_id("m_"), "sender": me, "at": now_label()} | message
    t["messages"].append(row)
    t["updated_ts"] = int(time.time())
    other = _other(t, me)
    if other not in t["unread_by"]:
        t["unread_by"].append(other)
    return row


def _preview(m: dict | None) -> str:
    if not m:
        return ""
    return f"Oferta {format_bs_card(m['amount_bob'])}" if m["type"] == "offer" else m["text"]


def thread_view(t: dict, me: str) -> dict:
    p = store.get_product(t["product_id"])
    return {k: v for k, v in t.items() if k not in ("unread_by", "messages")} | {
        "role": "buyer" if me == t["buyer_handle"] else "seller",
        "unread": me in t["unread_by"],
        "last_preview": _preview(t["messages"][-1] if t["messages"] else None),
        "counterpart": public_of(_other(t, me)),
        "product_title": p["title"], "product_image": p["images"][0],
    }


def find_or_start(product: dict, buyer: str) -> dict:
    for t in store.data["threads"]:
        if t["product_id"] == product["id"] and t["buyer_handle"] == buyer:
            return t
    t = {"id": new_id("c_"), "product_id": product["id"], "buyer_handle": buyer,
         "seller_handle": product["seller_handle"], "paid": False, "counteroffers": 0,
         "updated_ts": int(time.time()), "unread_by": [], "messages": []}
    store.data["threads"].insert(0, t)
    return t


@router.get("")
@locked
def list_threads(me: str = Depends(current_user)) -> dict:
    # A chat nobody wrote in yet is not shown.
    rows = [t for t in store.data["threads"] if me in (t["buyer_handle"], t["seller_handle"]) and (t["messages"] or t["paid"])]
    rows.sort(key=lambda t: -t["updated_ts"])
    return {"threads": [thread_view(t, me) for t in rows]}


@router.post("/start")
@locked
def start(payload: StartThreadRequest, me: str = Depends(active_user)) -> dict:
    p = store.get_product(payload.product_id)
    if not p or p["status"] in ("Eliminado", "Retirado", "Pausado"):
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if p["seller_handle"] == me:
        raise HTTPException(status_code=400, detail="Es tu propio anuncio.")
    t = find_or_start(p, me)
    store.save()
    return {"thread": thread_view(t, me)}


@router.get("/{thread_id}")
@locked
def get_thread(thread_id: str, me: str = Depends(current_user)) -> dict:
    t = _mine(thread_id, me)
    if me in t["unread_by"]:
        t["unread_by"].remove(me)
        store.save()
    return {"thread": thread_view(t, me), "messages": t["messages"],
            "product": product_view(store.get_product(t["product_id"]), me)}


@router.post("/{thread_id}/messages")
@locked
def send_message(thread_id: str, payload: SendMessageRequest, me: str = Depends(current_user)) -> dict:
    t = _mine(thread_id, me)
    if not t["paid"]:
        active_user(me)
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Escribe un mensaje.")
    if not t["paid"] and contains_contact_info(text):
        raise HTTPException(status_code=400, detail="Por tu seguridad, los datos de contacto se comparten después del pago. "
                                                    "Lo que pagues fuera de Tuti no está protegido.")
    row = _add(t, me, {"type": "text", "text": text})
    store.save()
    return {"message": row}


@router.post("/{thread_id}/offers")
@locked
def make_offer(thread_id: str, payload: OfferRequest, me: str = Depends(active_user)) -> dict:
    """The buyer offers a price, or either side answers a pending offer with another amount."""
    t = _mine(thread_id, me)
    p = store.get_product(t["product_id"])
    amount = round(payload.amount_bob, 2)
    if p["status"] != "Activo":
        raise HTTPException(status_code=409, detail="Este producto ya no está disponible.")
    if not p["accepts_offers"]:
        raise HTTPException(status_code=400, detail="Este vendedor no acepta ofertas para este producto.")
    lowest = max(rules.PRICE_MIN_BOB, p["price_bob"] * rules.OFFER_MIN_SHARE)
    if amount < lowest:
        raise HTTPException(status_code=400, detail=f"La oferta mínima es {format_bs_card(lowest)}.")
    if amount >= p["price_bob"]:
        raise HTTPException(status_code=400, detail="La oferta debe ser menor al precio publicado.")
    pending = next((m for m in t["messages"] if m["type"] == "offer" and m["status"] == "Pendiente"), None)
    if pending and pending["sender"] == me:
        raise HTTPException(status_code=409, detail="Ya tienes una oferta esperando respuesta.")
    if pending:
        if t["counteroffers"] >= rules.MAX_COUNTEROFFERS:
            raise HTTPException(status_code=409, detail="Ya no se pueden hacer más contraofertas: acepta o rechaza la última.")
        pending["status"] = "Contraoferta"
        t["counteroffers"] += 1
    elif me != t["buyer_handle"]:
        raise HTTPException(status_code=400, detail="Espera la oferta del comprador.")
    row = _add(t, me, {"type": "offer", "amount_bob": amount, "status": "Pendiente"})
    store.notify(_other(t, me), "offer", "Tienes una oferta", f"{format_bs_card(amount)} por {p['title']}", f"/chat/{t['id']}")
    store.save()
    return {"message": row}


@router.post("/{thread_id}/offers/{message_id}/respond")
@locked
def respond_offer(thread_id: str, message_id: str, payload: RespondOfferRequest, me: str = Depends(active_user)) -> dict:
    t = _mine(thread_id, me)
    offer = next((m for m in t["messages"] if m["id"] == message_id and m["type"] == "offer"), None)
    if not offer or offer["status"] != "Pendiente":
        raise HTTPException(status_code=409, detail="Esta oferta ya no espera respuesta.")
    if offer["sender"] == me:
        raise HTTPException(status_code=403, detail="Espera la respuesta de la otra persona.")
    p = store.get_product(t["product_id"])
    if payload.action == "reject":
        offer["status"] = "Rechazada"
        title, body = "Tu oferta fue rechazada", p["title"]
    else:
        if p["status"] != "Activo":
            raise HTTPException(status_code=409, detail="Este producto ya no está disponible.")
        offer["status"] = "Aceptada"
        p["status"] = "Reservado"
        p["reserved_for"] = t["buyer_handle"]
        p["reserved_until_ts"] = int(time.time()) + rules.OFFER_RESERVED_MINUTES * 60
        p["reserved_price_bob"] = offer["amount_bob"]
        title = "¡Oferta aceptada!"
        body = f"{p['title']} por {format_bs_card(offer['amount_bob'])}. Reservado {rules.OFFER_RESERVED_MINUTES // 60} horas para el comprador."
    store.notify(_other(t, me), "offer", title, body, f"/chat/{t['id']}")
    t["updated_ts"] = int(time.time())
    store.save()
    return {"ok": True}
