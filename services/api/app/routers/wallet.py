"""Rutas de billetera de vendedor, notificaciones y alertas de precio."""

from fastapi import APIRouter, HTTPException

from app.store import store

router = APIRouter(prefix="/api", tags=["wallet"])


@router.get("/wallet")
def get_wallet() -> dict:
    user = store.get_current_user()
    return store.compute_seller_wallet(user["handle"])


@router.get("/notifications")
def get_notifications() -> dict:
    notifs = store.data.get("notifications", [])
    return {
        "notifications": notifs,
        "unread_count": sum(1 for n in notifs if not n.get("read")),
    }


@router.post("/notifications/read-all")
def mark_all_read() -> dict:
    for n in store.data.get("notifications", []):
        n["read"] = True
    store.save()
    return {"ok": True}


@router.post("/price-alerts/{alert_id}/toggle")
def toggle_price_alert(alert_id: str) -> dict:
    for a in store.data.get("price_alerts", []):
        if a["id"] == alert_id:
            a["active"] = not a["active"]
            store.save()
            return {"ok": True, "alert": a}
    raise HTTPException(status_code=404, detail="Alerta no encontrada")
