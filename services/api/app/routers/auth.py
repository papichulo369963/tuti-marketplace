"""Rutas de autenticación, perfil y preferencias del usuario."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.store import store

router = APIRouter(prefix="/api/auth", tags=["auth"])


class SendOtpRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=15)
    channel: str = Field(default="SMS")


class VerifyOtpRequest(BaseModel):
    phone: str
    code: str = Field(..., min_length=6, max_length=6)


class UpdateProfileRequest(BaseModel):
    name: str | None = None
    zone: str | None = None
    email: str | None = None
    settings: dict | None = None
    bank_account: dict | None = None


@router.get("/me")
def get_me() -> dict:
    user = store.get_current_user()
    wallet = store.compute_seller_wallet(user["handle"])
    unread_notifications = sum(1 for n in store.data.get("notifications", []) if not n.get("read"))
    unread_messages = sum(t.get("unread", 0) for t in store.data.get("threads", []))
    active_order = next(
        (o for o in store.data.get("orders", []) if o["buyer_handle"] == user["handle"] and o["state"] in ("Pagado (retenido)", "Despachado", "Entregado")),
        None,
    )
    return {
        "user": user,
        "wallet_summary": {
            "retenido_bob": wallet["retenido_bob"],
            "en_reclamo_bob": wallet["en_reclamo_bob"],
            "transferido_mes_bob": wallet["transferido_mes_bob"],
        },
        "unread_notifications": unread_notifications,
        "unread_messages": unread_messages,
        "active_order": active_order,
    }


@router.get("/users/{handle}")
def get_public_profile(handle: str) -> dict:
    normalized = handle if handle.startswith("@") else f"@{handle}"
    user = store.get_user(normalized)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    listings = [p for p in store.data.get("products", []) if p["seller_handle"] == normalized and p["status"] == "Activo"]
    return {
        "user": {
            "handle": user["handle"],
            "name": user["name"],
            "short_name": user["short_name"],
            "city": user["city"],
            "zone": user["zone"],
            "verified": user["verified"],
            "seller_tier": user["seller_tier"],
            "buyer_tier": user["buyer_tier"],
            "rating": user["rating"],
            "sales_count": user["sales_count"],
            "lost_claims": user["lost_claims"],
            "response_time": user["response_time"],
            "member_since": user["member_since"],
        },
        "listings": listings,
    }


@router.post("/send-otp")
def send_otp(payload: SendOtpRequest) -> dict:
    digits = "".join(c for c in payload.phone if c.isdigit())
    if len(digits) < 8:
        raise HTTPException(status_code=400, detail="Revisa el número: deben ser 8 dígitos.")
    return {"ok": True, "phone": f"+591 {digits[-8:]}", "channel": payload.channel, "demo_code": "482910"}


@router.post("/verify-otp")
def verify_otp(payload: VerifyOtpRequest) -> dict:
    if not payload.code.isdigit() or len(payload.code) != 6:
        raise HTTPException(status_code=400, detail="Código incorrecto. Deben ser 6 dígitos.")
    return {"ok": True, "user": store.get_current_user(), "is_new_user": False}


@router.patch("/profile")
def update_profile(payload: UpdateProfileRequest) -> dict:
    user = store.get_current_user()
    if payload.name:
        user["name"] = payload.name.strip()
        parts = user["name"].split()
        user["short_name"] = f"{parts[0]} {parts[1][0]}." if len(parts) > 1 else parts[0]
    if payload.zone:
        user["zone"] = payload.zone
    if payload.email is not None:
        user["email"] = payload.email.strip()
    if payload.settings:
        user.setdefault("settings", {}).update(payload.settings)
    if payload.bank_account:
        user["bank_account"] = payload.bank_account
    store.save()
    return {"ok": True, "user": user}
