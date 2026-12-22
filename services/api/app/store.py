"""Datos de Tuti: personas, anuncios, pedidos, reclamos, chats y avisos."""

from __future__ import annotations

import copy
import functools
import json
import os
import re
import secrets
import threading
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable

from fastapi import HTTPException

from app.persistence import build_backend

# Repo root: services/api/app/store.py -> up 3 folders
ROOT_DIR = Path(__file__).resolve().parents[3]
SEED_PATH = Path(os.getenv("TUTI_SEED_PATH") or ROOT_DIR / "data" / "seed" / "tuti_seed.json")
STATE_PATH = Path(os.getenv("TUTI_STATE_PATH") or ROOT_DIR / "data" / "runtime" / "tuti_state.json")
# Sample people and listings so the app is not empty while the team tests ("0" starts empty).
SAMPLE_DATA = os.getenv("TUTI_SAMPLE_DATA", "1") != "0"

BOLIVIA = timezone(timedelta(hours=-4))
MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

# A Bolivian mobile (8 digits from 6 or 7, with or without spaces), a landline written
# together, or any number with a country code. Years and models ("2024-2025") are fine.
PHONE_REGEX = re.compile(r"(?<!\d)(?:(?:\+?591[\s.\-]{0,2})?[67](?:[\s.\-]{0,2}\d){7}|[234]\d{7})(?!\d)|\+\d[\d\s\-]{7,}")
URL_REGEX = re.compile(r"https?://|www\.|\w\.(?:com|bo|net|org)\b", re.IGNORECASE)
# "insta: @tienda": a user name of another app.
HANDLE_REGEX = re.compile(r"(?<!\w)@[A-Za-z0-9_.]{3,}")
# A phone number written in words: seven digits or more in a row.
SPOKEN_PHONE_REGEX = re.compile(r"(?:\b(?:cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b[\s,.\-]*){7,}", re.IGNORECASE)
EMAIL_REGEX = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
CONTACT_REGEXES = (PHONE_REGEX, URL_REGEX, EMAIL_REGEX, HANDLE_REGEX, SPOKEN_PHONE_REGEX)

# No 0/O or 1/I/L: people read these ids out loud.
ID_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def contains_contact_info(text: str) -> bool:
    """Detecta teléfonos, enlaces o correos, que no se permiten antes del pago."""
    return bool(text) and any(regex.search(text) for regex in CONTACT_REGEXES)


def now_label() -> str:
    """Hora de Bolivia legible: '2 dic 2026, 21:15'."""
    dt = datetime.now(BOLIVIA)
    return f"{dt.day} {MONTHS[dt.month - 1]} {dt.year}, {dt:%H:%M}"


def new_id(prefix: str) -> str:
    """Random, so an id is never reused, not even after the data is erased (the protected
    payment remembers every order id forever)."""
    return prefix + "".join(secrets.choice(ID_ALPHABET) for _ in range(8))


def _starting_data() -> dict[str, Any]:
    """Sample people and their listings, with no orders: every order comes from a real purchase."""
    seed = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    data: dict[str, Any] = {
        "categories": seed["categories"],
        "zones": seed["zones_scz"],
        "users": [],
        "products": [],
        "orders": [],
        "threads": [],
        "claims": [],
        "notifications": [],
        "reports": [],
        "audit_log": [],
    }
    if not SAMPLE_DATA:
        return data
    for u in seed["users"]:
        data["users"].append({
            "id": u["id"], "handle": u["handle"], "name": u["name"], "short_name": u["short_name"],
            "phone": "".join(c for c in u["phone"] if c.isdigit())[-8:],
            "city": u["city"], "zone": u["zone"], "member_since": u["member_since"],
            "sample": True, "saved": [], "ratings": [], "sales_count": 0, "purchases_count": 0,
        })
    now = int(time.time())
    for i, p in enumerate(seed["products"]):
        keep = ("id", "title", "category", "subcategory", "condition", "price_bob", "seller_handle", "zone",
                "accepts_offers", "description", "specs", "defects", "images")
        data["products"].append({k: p[k] for k in keep if k in p}
                                | {"status": "Activo", "views": 0, "created_ts": now - i * 60, "sample": True})
    return data


class _UndoLock:
    """The lock every change is made under. If a change breaks halfway, or cannot be saved,
    the data goes back to what was last saved: one bad request never stays in memory."""

    def __init__(self, undo: Callable[[], None]) -> None:
        self._lock = threading.RLock()
        self._undo = undo

    def __enter__(self) -> None:
        self._lock.acquire()

    def __exit__(self, kind, error, trace) -> None:
        try:
            # An HTTPException is a normal "no", given before changing anything.
            if error is not None and not isinstance(error, HTTPException):
                self._undo()
        finally:
            self._lock.release()


class TutiStore:
    def __init__(self) -> None:
        self.lock = _UndoLock(self._undo)
        self.backend = build_backend(STATE_PATH)
        self.data: dict[str, Any] = self.backend.read() or {}
        self._saved = json.dumps(self.data)
        if not self.data:
            self.reset()

    def _undo(self) -> None:
        self.data = json.loads(self._saved)

    def reset(self) -> None:
        with self.lock:
            self.data = _starting_data()
            self.save()

    def save(self) -> None:
        with self.lock:
            text = json.dumps(self.data, ensure_ascii=False, allow_nan=False)
            self.backend.write(text)
            self._saved = text

    # ---- finding things -------------------------------------------------
    def _find(self, table: str, key: str, value: str) -> dict[str, Any] | None:
        return next((row for row in self.data[table] if row[key] == value), None)

    def get_user(self, handle: str) -> dict[str, Any] | None:
        return self._find("users", "handle", handle)

    def get_product(self, product_id: str) -> dict[str, Any] | None:
        return self._find("products", "id", product_id)

    def get_order(self, order_id: str) -> dict[str, Any] | None:
        return self._find("orders", "id", order_id)

    def get_thread(self, thread_id: str) -> dict[str, Any] | None:
        return self._find("threads", "id", thread_id)

    def get_claim(self, claim_id: str) -> dict[str, Any] | None:
        return self._find("claims", "id", claim_id)

    # ---- records --------------------------------------------------------
    def notify(self, handle: str, kind: str, title: str, body: str, href: str) -> None:
        """A message in one person's notifications. href is a screen of the app."""
        rows = self.data["notifications"]
        rows.insert(0, {"id": new_id("n_"), "user": handle, "type": kind, "title": title, "body": body,
                        "at": now_label(), "ts": int(time.time()), "read": False, "href": href})
        mine = [n for n in rows if n["user"] == handle]
        for old in mine[100:]:
            rows.remove(old)

    def add_audit(self, actor: str, action: str, target: str, detail: str) -> None:
        self.data["audit_log"].insert(0, {"id": new_id("log_"), "actor": actor, "action": action,
                                          "target": target, "detail": detail, "at": now_label()})


store = TutiStore()


def locked(fn):
    """One request at a time touches the data; the answer is a copy, safe to send afterwards."""

    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        with store.lock:
            return copy.deepcopy(fn(*args, **kwargs))

    return wrapper
