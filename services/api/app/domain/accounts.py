"""Personas: su cuenta, su nombre de usuario y lo que otros pueden ver de ellas."""

import re
import unicodedata
from datetime import datetime

from app.store import BOLIVIA, MONTHS, new_id, store


def make_handle(name: str) -> str:
    """'María José Peña' -> '@maria.jose', with a number if it is taken."""
    plain = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    words = re.findall(r"[a-z0-9]+", plain)[:2] or ["persona"]
    base = "@" + ".".join(words)[:24]
    handle, n = base, 2
    while store.get_user(handle):
        handle, n = f"{base}{n}", n + 1
    return handle


def short_name(name: str) -> str:
    parts = name.split()
    return f"{parts[0]} {parts[1][0]}." if len(parts) > 1 else parts[0]


def new_user(phone: str, name: str, zone: str, pin_hash: str) -> dict:
    today = datetime.now(BOLIVIA)
    return {
        "id": new_id("u_"), "handle": make_handle(name), "name": name, "short_name": short_name(name),
        "phone": phone, "city": "Santa Cruz de la Sierra", "zone": zone,
        "member_since": f"{MONTHS[today.month - 1]} {today.year}", "pin_hash": pin_hash,
        "saved": [], "ratings": [], "sales_count": 0, "purchases_count": 0,
    }


def public_view(user: dict) -> dict:
    """What anyone may see. Never the phone."""
    stars = [r["stars"] for r in user.get("ratings", [])]
    return {
        "handle": user["handle"], "name": user["name"], "short_name": user["short_name"],
        "city": user["city"], "zone": user["zone"], "member_since": user["member_since"],
        "sales_count": user.get("sales_count", 0), "purchases_count": user.get("purchases_count", 0),
        "rating": round(sum(stars) / len(stars), 1) if stars else None, "rating_count": len(stars),
    }


def own_view(user: dict) -> dict:
    return public_view(user) | {"phone": user["phone"]}


def public_of(handle: str) -> dict:
    user = store.get_user(handle)
    return public_view(user) if user else {"handle": handle, "name": handle, "short_name": handle, "city": "", "zone": "",
                                           "member_since": "", "sales_count": 0, "purchases_count": 0, "rating": None, "rating_count": 0}
