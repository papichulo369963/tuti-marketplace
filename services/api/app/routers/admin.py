"""Rutas del panel interno del equipo TUTI (escritorio, separado de la app de usuario)."""

from decimal import Decimal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.domain.money import round_half_up
from app.domain.settlement import settlement_adapter
from app.store import now_label, store

router = APIRouter(prefix="/api/admin", tags=["admin"])


class ResolveClaimRequest(BaseModel):
    decision: str = Field(..., pattern="^(Liberar|Devolver|Reembolso parcial)$")
    explanation: str = Field(..., min_length=10)
    partial_buyer_bob: float | None = None


class DecideVerificationRequest(BaseModel):
    decision: str = Field(..., pattern="^(Aprobado|Rechazado)$")
    reason: str = ""


@router.get("/overview")
def admin_overview() -> dict:
    orders = store.data.get("orders", [])
    claims = store.data.get("claims", [])
    verifications = store.data.get("verifications", [])
    retenido_total = sum(Decimal(str(o["buyer_paid_bob"])) for o in orders if o["state"] in ("Pagado (retenido)", "Despachado", "Entregado", "En reclamo"))
    comision_mes = sum(Decimal(str(o["tuti_earns_bob"])) for o in orders if o["state"] not in ("Esperando pago", "Expirado", "Cancelado"))
    return {
        "retenido_total_bob": float(round_half_up(retenido_total)),
        "orders_total": len(orders),
        "claims_open": sum(1 for c in claims if c["status"] in ("En revisión", "En apelación")),
        "verifications_pending": sum(1 for v in verifications if v["status"] == "Pendiente"),
        "comision_mes_bob": float(round_half_up(comision_mes)),
        "audit_log": store.data.get("audit_log", [])[:12],
    }


@router.get("/orders")
def admin_orders() -> dict:
    return {"orders": store.data.get("orders", [])}


@router.get("/claims")
def admin_claims() -> dict:
    return {"claims": store.data.get("claims", [])}


@router.post("/claims/{claim_id}/resolve")
def resolve_claim(claim_id: str, payload: ResolveClaimRequest) -> dict:
    c = store.get_claim(claim_id)
    if not c:
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    o = store.get_order(c["order_id"])
    if not o:
        raise HTTPException(status_code=404, detail="Pedido asociado no encontrado")

    if payload.decision == "Liberar":
        seller = store.get_user(o["seller_handle"]) or {}
        bank = seller.get("bank_account", {}).get("account_masked", "****4821")
        receipt = settlement_adapter.release_funds(o["id"], bank, o["seller_gets_bob"], order=o)
        o["state"] = "Liberado"
        o["wallet_state"] = "Transferido"
        o["transferred_at"] = now_label()
    elif payload.decision == "Devolver":
        receipt = settlement_adapter.refund_funds(o["id"], o["buyer_paid_bob"], order=o, decided_by_team=True)
        o["state"] = "Devuelto"
        o["wallet_state"] = "Devuelto"
    else:
        buyer_amt = payload.partial_buyer_bob or round(o["buyer_paid_bob"] * 0.5, 2)
        seller_amt = max(0.0, round(o["seller_gets_bob"] - buyer_amt, 2))
        receipt = settlement_adapter.partial_refund(o["id"], buyer_amt, seller_amt, order=o)
        o["state"] = "Reembolso parcial"
        o["wallet_state"] = "Transferido"

    if receipt["status"] == "DECIDED":
        # On the real program the money moves only after the appeal window closes.
        o["state"] = "Decidido (plazo de apelación)"
        o["wallet_state"] = "En reclamo"
    o.setdefault("settlement", {})["status"] = receipt["status"]
    c["status"] = "Resuelto"
    c["decision"] = payload.decision
    c["decision_explanation"] = payload.explanation.strip()
    store.add_audit("Operador TUTI", f"Reclamo resuelto: {payload.decision}", claim_id, payload.explanation.strip())
    store.add_notification("claim", f"Reclamo {claim_id} resuelto", f"Decisión: {payload.decision}.", href=f"/reclamos/{claim_id}")
    store.save()
    return {"ok": True, "claim": c, "order": o}


@router.get("/verifications")
def admin_verifications() -> dict:
    return {"verifications": store.data.get("verifications", [])}


@router.post("/verifications/{ver_id}/decide")
def decide_verification(ver_id: str, payload: DecideVerificationRequest) -> dict:
    for v in store.data.get("verifications", []):
        if v["id"] == ver_id:
            v["status"] = payload.decision
            store.add_audit("Operador TUTI", f"Verificación {payload.decision}", v["user_handle"], payload.reason or "Revisión KYC")
            store.save()
            return {"ok": True, "verification": v}
    raise HTTPException(status_code=404, detail="Verificación no encontrada")


@router.post("/verifications/{ver_id}/reveal-ci")
def reveal_ci(ver_id: str) -> dict:
    for v in store.data.get("verifications", []):
        if v["id"] == ver_id:
            store.add_audit("Operador TUTI", "Revelar Carnet (CI)", v["user_handle"], f"Acceso auditado a {ver_id}")
            store.save()
            return {"ok": True, "ci_full": v["ci_full"]}
    raise HTTPException(status_code=404, detail="Verificación no encontrada")


@router.get("/demand")
def admin_demand() -> dict:
    return {"demand": store.data.get("demand_metrics", [])}
