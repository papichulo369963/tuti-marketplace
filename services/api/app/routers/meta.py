"""Datos que la app necesita al abrir: categorías, zonas, reglas y si estamos en modo de prueba."""

from fastapi import APIRouter

from app.domain import rules
from app.domain.settlement import settlement
from app.routers.auth import SAMPLE_PIN
from app.store import SAMPLE_DATA, locked, store

router = APIRouter(prefix="/api", tags=["meta"])


@router.get("/health")
def health() -> dict:
    """protected_payment: simulated, preparing or ready (on the test network)."""
    answer = {"status": "ok", "app": "Tuti", "protected_payment": "simulated", "data_survives_restart": store.backend.durable}
    if settlement.network != "simulado":
        # The address is public; whoever publishes the site sends the free test SOL there.
        answer |= {"protected_payment": "ready" if settlement.ready else "preparing",
                   "test_sol_address": str(settlement.chain.operator.pubkey())}
    return answer


@router.get("/meta")
@locked
def meta() -> dict:
    samples = [{"name": u["name"], "phone": u["phone"], "pin": SAMPLE_PIN}
               for u in store.data["users"] if u.get("sample") and SAMPLE_DATA]
    return {
        "categories": [c["name"] for c in store.data["categories"]],
        "zones": store.data["zones"],
        "rules": rules.public(),
        # No bank is connected yet: every payment is a test until a provider is chosen.
        "test_payments": True,
        "sample_accounts": samples,
    }
