"""Rutas de reclamos, evidencias y apelaciones."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.domain.settlement import settlement_adapter
from app.store import now_label, store

router = APIRouter(prefix="/api/claims", tags=["claims"])

VALID_REASONS = [
    "No llegó",
    "No es lo descrito",
    "No funciona",
    "Llegó dañado",
    "Es otro producto",
]


class CreateClaimRequest(BaseModel):
    order_id: str
    reason: str
    description: str = Field(..., min_length=20, max_length=1000)
    requested_resolution: str = "Devolver el producto y recibir mi dinero"
    requested_discount_bob: float | None = None
    evidence_images: list[str] = ["/products/p7-defecto.svg"]


class RespondClaimRequest(BaseModel):
    action: str  # "accept_return" | "offer_discount" | "dispute"
    message: str = ""
    discount_bob: float | None = None
    evidence_images: list[str] = []


class AppealClaimRequest(BaseModel):
    reason: str = Field(..., min_length=10)


@router.get("")
def list_claims() -> dict:
    return {"claims": store.data.get("claims", [])}


@router.get("/{claim_id}")
def get_claim(claim_id: str) -> dict:
    c = store.get_claim(claim_id)
    if not c:
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    order = store.get_order(c["order_id"])
    return {"claim": c, "order": order}


@router.post("")
def create_claim(payload: CreateClaimRequest) -> dict:
    if payload.reason not in VALID_REASONS:
        raise HTTPException(status_code=400, detail="Motivo inválido. Arrepentirse de un usado no es motivo de reclamo.")
    o = store.get_order(payload.order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if o["state"] not in ("Pagado (retenido)", "Despachado", "Entregado"):
        raise HTTPException(status_code=400, detail="Este pedido no admite reclamo en su estado actual.")

    claim_id = f"REC-{o['id'].lstrip('#TT-')}"
    claim = {
        "id": claim_id,
        "order_id": o["id"],
        "product_id": o["product_id"],
        "product_title": o["product_title"],
        "buyer_handle": o["buyer_handle"],
        "seller_handle": o["seller_handle"],
        "amount_frozen_bob": o["buyer_paid_bob"],
        "reason": payload.reason,
        "requested_resolution": payload.requested_resolution,
        "requested_discount_bob": payload.requested_discount_bob,
        "description": payload.description.strip(),
        "buyer_evidence": payload.evidence_images,
        "seller_evidence": [],
        "seller_response": None,
        "status": "En revisión",
        "seller_deadline": "Vendedor responde en 24 h",
        "tuti_deadline": "TUTI decide en 72 h",
        "decision": None,
        "decision_explanation": None,
        "appealed": False,
        "messages": [
            {"sender": o["buyer_handle"], "text": payload.description.strip(), "at": now_label()},
        ],
    }
    o["state"] = "En reclamo"
    o["wallet_state"] = "En reclamo"
    o["claim_id"] = claim_id
    o["deadline_label"] = f"En reclamo · {payload.reason}"
    o.setdefault("settlement", {})["status"] = settlement_adapter.freeze(o["id"], order=o)["status"]
    o["timeline"].append({"step": "En reclamo", "at": now_label(), "done": True})
    store.data.setdefault("claims", []).insert(0, claim)
    store.add_notification("claim", "Reclamo abierto", f"Reclamo {claim_id} abierto sobre {o['id']}. Pago congelado.", href=f"/reclamos/{claim_id}")
    store.add_audit("Comprador", "Reclamo abierto", o["id"], f"Motivo: {payload.reason}")
    store.save()
    return {"ok": True, "claim": claim}


@router.post("/{claim_id}/respond")
def respond_claim(claim_id: str, payload: RespondClaimRequest) -> dict:
    c = store.get_claim(claim_id)
    if not c:
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    c["seller_response"] = payload.message or payload.action
    if payload.evidence_images:
        c["seller_evidence"].extend(payload.evidence_images)
    c["messages"].append({
        "sender": c["seller_handle"],
        "text": payload.message or f"Respuesta: {payload.action}",
        "at": now_label(),
    })
    c["seller_deadline"] = "Respondido"
    store.save()
    return {"ok": True, "claim": c}


@router.post("/{claim_id}/appeal")
def appeal_claim(claim_id: str, payload: AppealClaimRequest) -> dict:
    c = store.get_claim(claim_id)
    if not c:
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    if not c.get("decision"):
        raise HTTPException(status_code=400, detail="Solo puedes apelar después de recibir una decisión de TUTI.")
    if c.get("appealed"):
        raise HTTPException(status_code=400, detail="Ya usaste tu única apelación en este reclamo.")
    c["appealed"] = True
    c["status"] = "En apelación"
    c["messages"].append({"sender": store.get_current_user()["handle"], "text": f"Apelación: {payload.reason}", "at": now_label()})
    store.add_audit("Usuario", "Apelación enviada", claim_id, payload.reason)
    store.save()
    return {"ok": True, "claim": c}
