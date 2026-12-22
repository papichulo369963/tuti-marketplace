"""Panel del equipo: resumen, pedidos, reclamos, apelaciones, anuncios, personas y registro."""

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from app.domain import order_flow, rules
from app.domain.accounts import own_view
from app.domain.money import round_half_up
from app.domain.settlement import Outcome, settlement
from app.requests import Request
from app.routers.products import product_view
from app.security import arbiter_of, check_team_password, make_token, team_member, tries
from app.store import locked, store

router = APIRouter(prefix="/api/admin", tags=["admin"])


class TeamLoginRequest(Request):
    name: str = Field(..., max_length=40)
    password: str = Field(..., max_length=200)


class DecisionRequest(Request):
    kind: str = Field(..., pattern="^(refund|release|split)$")
    buyer_bob: float = 0
    explanation: str = Field(..., min_length=10, max_length=1000)


class BlockRequest(Request):
    blocked: bool


def _bob(amounts) -> float:
    return float(round_half_up(sum((Decimal(str(a)) for a in amounts), Decimal("0"))))


def _order_row(o: dict) -> dict:
    return {k: v for k, v in o.items() if k not in ("delivery_code", "qr_payload", "pending")}


@router.post("/login")
def team_login(payload: TeamLoginRequest) -> dict:
    name = payload.name.strip().lower()
    tries.start(f"team:{name}")
    if not check_team_password(name, payload.password):
        raise HTTPException(status_code=400, detail="El nombre o la contraseña no coinciden.")
    tries.clear(f"team:{name}")
    with store.lock:
        store.add_audit(name, "Entró al panel", "", "")
        store.save()
    return {"token": make_token("team", name, rules.TEAM_SESSION_HOURS * 3600), "name": name}


@router.get("/overview")
def overview(member: str = Depends(team_member)) -> dict:
    payment = settlement.describe()  # may ask the network: outside the lock
    with store.lock:
        orders, claims = store.data["orders"], store.data["claims"]
        held = [o for o in orders if o["state"] in order_flow.MONEY_HELD]
        released = [o for o in orders if o["state"] == order_flow.RELEASED]
        return {
            "member": member,
            "payment": payment,
            "data_survives_restart": store.backend.durable,
            "money_held_bob": _bob(o["buyer_paid_bob"] for o in held),
            "orders_held": len(held),
            "sales_done": len(released),
            "fees_bob": _bob(o["tuti_earns_bob"] for o in released),
            "people": len(store.data["users"]),
            "claims_to_decide": sum(c["status"] == "En revisión" for c in claims),
            "appeals_to_decide": sum(c["status"] == "En apelación" for c in claims),
            "reports_open": sum(r["open"] for r in store.data["reports"]),
        }


@router.get("/orders")
@locked
def all_orders(member: str = Depends(team_member)) -> dict:
    return {"orders": [_order_row(o) for o in store.data["orders"][:200]]}


@router.get("/claims")
@locked
def all_claims(member: str = Depends(team_member)) -> dict:
    return {"claims": [c | {"can_decide": c.get("decided_by_arbiter") != arbiter_of(member),
                            "order": _order_row(store.get_order(c["order_id"]))} for c in store.data["claims"][:200]]}


def _checked(claim_id: str, payload: DecisionRequest) -> tuple[dict, Outcome]:
    claim = store.get_claim(claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Reclamo no encontrado")
    buyer = round(payload.buyer_bob, 2) if payload.kind == "split" else 0.0
    if payload.kind == "split" and not 0 < buyer < claim["amount_bob"]:
        raise HTTPException(status_code=400, detail="La parte del comprador debe ser mayor a 0 y menor al total.")
    return claim, {"kind": payload.kind, "buyer_bob": buyer}


@router.post("/claims/{claim_id}/decide")
def decide(claim_id: str, payload: DecisionRequest, member: str = Depends(team_member)) -> dict:
    with store.lock:
        claim, outcome = _checked(claim_id, payload)
        if claim["status"] == "Esperando al vendedor":
            raise HTTPException(status_code=409, detail="El vendedor todavía está a tiempo de responder.")
    order_flow.decide(claim["order_id"], outcome, payload.explanation.strip(), member, arbiter_of(member))
    return {"ok": True}


@router.post("/claims/{claim_id}/decide-appeal")
def decide_appeal(claim_id: str, payload: DecisionRequest, member: str = Depends(team_member)) -> dict:
    with store.lock:
        claim, outcome = _checked(claim_id, payload)
    order_flow.decide_appeal(claim["order_id"], outcome, payload.explanation.strip(), member, arbiter_of(member))
    return {"ok": True}


@router.get("/listings")
@locked
def listings(member: str = Depends(team_member)) -> dict:
    reports: dict[str, list[str]] = {}
    for r in store.data["reports"]:
        if r["open"]:
            reports.setdefault(r["product_id"], []).append(r["reason"])
    rows = [product_view(p, None) | {"reports": reports.get(p["id"], [])}
            for p in store.data["products"] if p["status"] != "Eliminado"]
    rows.sort(key=lambda p: -len(p["reports"]))
    return {"products": rows}


@router.post("/listings/{product_id}/{action}")
@locked
def review_listing(product_id: str, action: str, member: str = Depends(team_member)) -> dict:
    """take-down hides it, restore shows it again, dismiss closes its reports."""
    p = store.get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Anuncio no encontrado")
    if action == "take-down":
        if p["status"] not in ("Activo", "Pausado"):
            raise HTTPException(status_code=409, detail="Solo se retira un anuncio que está a la venta.")
        p["status"] = "Retirado"
        store.notify(p["seller_handle"], "listing", "Retiramos tu anuncio", f"{p['title']} no cumple las reglas de Tuti.", "/vender")
    elif action == "restore":
        if p["status"] != "Retirado":
            raise HTTPException(status_code=409, detail="Este anuncio no está retirado.")
        p["status"] = "Activo"
    elif action != "dismiss":
        raise HTTPException(status_code=404, detail="Acción desconocida")
    for r in store.data["reports"]:
        if r["product_id"] == product_id:
            r["open"] = False
    store.add_audit(member, {"take-down": "Anuncio retirado", "restore": "Anuncio repuesto", "dismiss": "Reportes revisados"}[action],
                    product_id, p["title"])
    store.save()
    return {"ok": True}


@router.get("/people")
@locked
def people(member: str = Depends(team_member)) -> dict:
    return {"people": [own_view(u) | {"id": u["id"], "blocked": bool(u.get("blocked")), "sample": bool(u.get("sample"))}
                       for u in store.data["users"]]}


@router.post("/people/{handle}/block")
@locked
def block(handle: str, payload: BlockRequest, member: str = Depends(team_member)) -> dict:
    """A suspended person cannot publish, buy or write to new people; they can finish the orders they have."""
    user = store.get_user(handle)
    if not user:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    user["blocked"] = payload.blocked
    if payload.blocked:
        for p in store.data["products"]:
            if p["seller_handle"] == handle and p["status"] == "Activo":
                p["status"] = "Pausado"
    store.add_audit(member, "Cuenta suspendida" if payload.blocked else "Cuenta reactivada", handle, "")
    store.save()
    return {"ok": True}


@router.get("/log")
@locked
def log(member: str = Depends(team_member)) -> dict:
    """Everything that happened, newest first. There is no way to erase it from the panel."""
    return {"log": store.data["audit_log"][:300]}
