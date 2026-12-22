"""Reclamos: el comprador avisa que algo está mal, el vendedor responde, el equipo decide
y cualquiera de los dos puede apelar una vez."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.domain import order_flow
from app.routers.images import check_uploaded
from app.routers.orders import order_view
from app.security import current_user
from app.store import locked, new_id, now_label, store

router = APIRouter(prefix="/api/claims", tags=["claims"])

REASONS = ("No es lo descrito", "No funciona", "Está dañado", "Es otro producto", "El vendedor no aparece")


class CreateClaimRequest(BaseModel):
    order_id: str
    reason: str
    description: str = Field(..., min_length=20, max_length=1000)
    images: list[str] = Field(default=[], max_length=6)


class AnswerRequest(BaseModel):
    message: str = Field(..., min_length=10, max_length=1000)
    images: list[str] = Field(default=[], max_length=6)


class AppealRequest(BaseModel):
    reason: str = Field(..., min_length=10, max_length=1000)


def claim_view(claim: dict, me: str) -> dict:
    hidden = ("decided_by", "decided_by_arbiter", "appeal_decided_by")
    return {k: v for k, v in claim.items() if k not in hidden}


def _mine(claim_id: str, me: str) -> dict:
    c = store.get_claim(claim_id)
    if not c or me not in (c["buyer_handle"], c["seller_handle"]):
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    return c


def _answer(claim_id: str, me: str) -> dict:
    c = store.get_claim(claim_id)
    return {"claim": claim_view(c, me), "order": order_view(store.get_order(c["order_id"]), me)}


@router.get("/{claim_id}")
@locked
def get_claim(claim_id: str, me: str = Depends(current_user)) -> dict:
    return _answer(_mine(claim_id, me)["id"], me)


@router.post("")
def create_claim(payload: CreateClaimRequest, me: str = Depends(current_user)) -> dict:
    if payload.reason not in REASONS:
        raise HTTPException(status_code=400, detail="Elige qué pasó.")
    images = check_uploaded(payload.images)
    with store.lock:
        o = store.get_order(payload.order_id)
        if not o or o["buyer_handle"] != me:
            raise HTTPException(status_code=404, detail="Pedido no encontrado")

    def make(order: dict) -> dict:
        return {
            "id": new_id("REC-"), "order_id": order["id"], "product_title": order["product_title"],
            "product_image": order["product_image"], "buyer_handle": order["buyer_handle"],
            "seller_handle": order["seller_handle"], "amount_bob": order["buyer_paid_bob"],
            "reason": payload.reason, "description": payload.description.strip(), "buyer_images": images,
            "seller_answer": None, "seller_images": [], "status": "Esperando al vendedor", "created_at": now_label(),
        }

    order = order_flow.open_claim(payload.order_id, make)
    with store.lock:
        return _answer(order["claim_id"], me)


@router.post("/{claim_id}/answer")
@locked
def answer_claim(claim_id: str, payload: AnswerRequest, me: str = Depends(current_user)) -> dict:
    """The seller does not agree and explains. To agree, the seller gives the money back (orders/refund)."""
    c = _mine(claim_id, me)
    if me != c["seller_handle"]:
        raise HTTPException(status_code=403, detail="Aquí responde el vendedor.")
    if c["status"] != "Esperando al vendedor":
        raise HTTPException(status_code=409, detail="Este reclamo ya tiene tu respuesta.")
    c.update(seller_answer=payload.message.strip(), seller_images=check_uploaded(payload.images), status="En revisión")
    store.notify(c["buyer_handle"], "claim", "El vendedor respondió", "Ahora el equipo de Tuti revisa el reclamo.", f"/reclamo/{claim_id}")
    store.add_audit(me, "Respuesta del vendedor", claim_id, c["seller_answer"][:200])
    store.save()
    return _answer(claim_id, me)


@router.post("/{claim_id}/appeal")
def appeal_claim(claim_id: str, payload: AppealRequest, me: str = Depends(current_user)) -> dict:
    with store.lock:
        order_id = _mine(claim_id, me)["order_id"]
    order_flow.appeal(order_id, me, payload.reason.strip())
    with store.lock:
        return _answer(claim_id, me)
