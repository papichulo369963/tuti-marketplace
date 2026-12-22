"""Cuenta de cada persona: crear, entrar con celular y PIN, y cambiar los datos.

No SMS yet (it costs money and needs a provider), so the phone number is not checked: the
PIN each person chooses is what protects the account."""

import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.domain import rules
from app.domain.accounts import new_user, own_view, public_of, short_name
from app.security import check_pin, current_user, hash_pin, make_token, tries
from app.store import SAMPLE_DATA, contains_contact_info, locked, store

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Sample people can be used by anyone on the team to try both sides of a sale.
SAMPLE_PIN = "123456"


class LoginRequest(BaseModel):
    phone: str = Field(..., max_length=20)
    pin: str = Field(..., max_length=12)


class RegisterRequest(LoginRequest):
    name: str = Field(..., min_length=2, max_length=60)
    zone: str = Field(..., max_length=60)


class ProfileRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=60)
    zone: str | None = Field(default=None, max_length=60)


class ChangePinRequest(BaseModel):
    pin: str = Field(..., max_length=12)
    new_pin: str = Field(..., max_length=12)


def clean_phone(text: str) -> str:
    digits = re.sub(r"\D", "", text)
    if len(digits) == 11 and digits.startswith("591"):
        digits = digits[3:]
    if not re.fullmatch(r"[67]\d{7}", digits):
        raise HTTPException(status_code=400, detail="Revisa el número: son 8 dígitos y empieza con 6 o 7.")
    return digits


def _check_new_pin(pin: str) -> None:
    if not re.fullmatch(rf"\d{{{rules.PIN_DIGITS}}}", pin):
        raise HTTPException(status_code=400, detail=f"El PIN tiene {rules.PIN_DIGITS} dígitos.")
    if len(set(pin)) == 1 or pin in "0123456789012345" or pin in "9876543210987654":
        raise HTTPException(status_code=400, detail="Elige un PIN más difícil de adivinar.")


def _clean_name(name: str) -> str:
    name = " ".join(name.split())
    if len(name) < 2 or contains_contact_info(name):
        raise HTTPException(status_code=400, detail="Escribe solo tu nombre.")
    return name


def _session(user: dict) -> dict:
    return {"token": make_token("user", user["id"], rules.SESSION_DAYS * 86_400), "user": own_view(user)}


def _by_phone(phone: str) -> dict | None:
    return next((u for u in store.data["users"] if u["phone"] == phone), None)


def _pin_is_right(user: dict | None, pin: str) -> bool:
    if not user:
        return False
    if user.get("sample") and SAMPLE_DATA:
        return pin == SAMPLE_PIN
    return bool(user.get("pin_hash")) and check_pin(pin, user["pin_hash"])


@router.post("/register")
def register(payload: RegisterRequest) -> dict:
    phone = clean_phone(payload.phone)
    name = _clean_name(payload.name)
    _check_new_pin(payload.pin)
    pin_hash = hash_pin(payload.pin)
    with store.lock:
        if payload.zone not in store.data["zones"]:
            raise HTTPException(status_code=400, detail="Elige tu zona.")
        if _by_phone(phone):
            raise HTTPException(status_code=409, detail="Ese número ya tiene cuenta. Entra con tu PIN.")
        user = new_user(phone, name, payload.zone, pin_hash)
        store.data["users"].append(user)
        store.save()
        return _session(user)


@router.post("/login")
def login(payload: LoginRequest) -> dict:
    phone = clean_phone(payload.phone)
    tries.check(phone)
    with store.lock:
        user = dict(_by_phone(phone) or {}) or None
    if not _pin_is_right(user, payload.pin):
        tries.wrong(phone)
        raise HTTPException(status_code=400, detail="El número o el PIN no coinciden.")
    if user.get("blocked"):
        raise HTTPException(status_code=403, detail="Esta cuenta está suspendida por el equipo de Tuti.")
    tries.clear(phone)
    return _session(user)


@router.get("/me")
@locked
def get_me(me: str = Depends(current_user)) -> dict:
    unread = sum(1 for n in store.data["notifications"] if n["user"] == me and not n["read"])
    chats = sum(1 for t in store.data["threads"] if me in t["unread_by"])
    return {"user": own_view(store.get_user(me)), "unread_notifications": unread, "unread_chats": chats}


@router.patch("/me")
@locked
def update_me(payload: ProfileRequest, me: str = Depends(current_user)) -> dict:
    user = store.get_user(me)
    if payload.name is not None:
        user["name"] = _clean_name(payload.name)
        user["short_name"] = short_name(user["name"])
    if payload.zone is not None:
        if payload.zone not in store.data["zones"]:
            raise HTTPException(status_code=400, detail="Elige tu zona.")
        user["zone"] = payload.zone
    store.save()
    return {"user": own_view(user)}


@router.post("/change-pin")
def change_pin(payload: ChangePinRequest, me: str = Depends(current_user)) -> dict:
    tries.check(me)
    with store.lock:
        user = store.get_user(me)
        if user.get("sample"):
            raise HTTPException(status_code=400, detail="Las cuentas de prueba no cambian de PIN.")
        if not _pin_is_right(user, payload.pin):
            tries.wrong(me)
            raise HTTPException(status_code=400, detail="El PIN actual no es correcto.")
        _check_new_pin(payload.new_pin)
        user["pin_hash"] = hash_pin(payload.new_pin)
        store.save()
    return {"ok": True}


@router.get("/users/{handle}")
@locked
def get_public_profile(handle: str) -> dict:
    user = store.get_user(handle if handle.startswith("@") else f"@{handle}")
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    from app.routers.products import product_view

    listings = [product_view(p, None) for p in store.data["products"]
                if p["seller_handle"] == user["handle"] and p["status"] == "Activo"]
    ratings = [{**r, "by": public_of(r["by"])["short_name"]} for r in user.get("ratings", [])]
    return {"user": public_of(user["handle"]), "listings": listings, "ratings": ratings[:20]}
