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
    info = settlement.describe() if settlement.network == "simulado" else {"mode": "solana", "ready": settlement.ready}
    state = "simulated" if info["mode"] == "simulated" else "ready" if info["ready"] else "preparing"
    return {"status": "ok", "app": "Tuti", "protected_payment": state, "data_survives_restart": store.backend.durable}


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
