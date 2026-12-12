"""Almacén en memoria con respaldo JSON para TUTI MVP."""

from __future__ import annotations

import copy
import json
import os
import re
import threading
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from typing import Any

from app.domain.money import round_half_up

# Repo root: services/api/app/store.py -> up 3 folders
ROOT_DIR = Path(__file__).resolve().parents[3]
SEED_PATH = Path(os.getenv("TUTI_SEED_PATH", ROOT_DIR / "data" / "seed" / "tuti_seed.json"))
STATE_PATH = Path(os.getenv("TUTI_STATE_PATH", ROOT_DIR / "data" / "runtime" / "tuti_state.json"))

PHONE_REGEX = re.compile(r"(\+?\d[\d\s\-]{6,}\d)")
URL_REGEX = re.compile(r"(https?://|www\.|\.com|\.bo|\.net|\.org)", re.IGNORECASE)
EMAIL_REGEX = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def contains_contact_info(text: str) -> bool:
    """Detecta teléfonos, enlaces o correos electrónicos para bloquear fuga fuera de TUTI."""
    if not text:
        return False
    return bool(PHONE_REGEX.search(text) or URL_REGEX.search(text) or EMAIL_REGEX.search(text))


def now_label() -> str:
    """Devuelve la hora actual legible en formato '2 dic 2026, 21:15'."""
    months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
    dt = datetime.now()
    return f"{dt.day} {months[dt.month - 1]} {dt.year}, {dt.strftime('%H:%M')}"


class TutiStore:
    """Estado central sincronizado con tuti_seed.json."""

    def __init__(self) -> None:
        self._lock = threading.RLock()
        self.data: dict[str, Any] = {}
        self.load(force_seed=not STATE_PATH.exists())

    def load(self, force_seed: bool = False) -> None:
        with self._lock:
            src = SEED_PATH if (force_seed or not STATE_PATH.exists()) else STATE_PATH
            with open(src, "r", encoding="utf-8") as f:
                self.data = json.load(f)
            if force_seed:
                self.save()

    def reset(self) -> dict[str, Any]:
        with self._lock:
            with open(SEED_PATH, "r", encoding="utf-8") as f:
                self.data = json.load(f)
            self.save()
            return copy.deepcopy(self.data)

    def save(self) -> None:
        with self._lock:
            STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
            with open(STATE_PATH, "w", encoding="utf-8") as f:
                json.dump(self.data, f, ensure_ascii=False, indent=2)

    def get_user(self, handle: str) -> dict[str, Any] | None:
        for u in self.data.get("users", []):
            if u["handle"] == handle:
                return u
        return None

    def get_current_user(self) -> dict[str, Any]:
        user = self.get_user("@alex.rivera")
        assert user is not None
        return user

    def get_product(self, product_id: str) -> dict[str, Any] | None:
        for p in self.data.get("products", []):
            if p["id"] == product_id:
                return p
        return None

    def get_order(self, order_id: str) -> dict[str, Any] | None:
        normalized = order_id if order_id.startswith("#") else f"#{order_id}"
        for o in self.data.get("orders", []):
            if o["id"] == normalized or o["id"].lstrip("#") == order_id.lstrip("#"):
                return o
        return None

    def get_thread(self, thread_id: str) -> dict[str, Any] | None:
        for t in self.data.get("threads", []):
            if t["id"] == thread_id:
                return t
        return None

    def get_claim(self, claim_id: str) -> dict[str, Any] | None:
        for c in self.data.get("claims", []):
            if c["id"] == claim_id:
                return c
        return None

    def compute_seller_wallet(self, seller_handle: str = "@alex.rivera") -> dict[str, Any]:
        """Calcula los saldos del vendedor directamente desde las órdenes (fuente única)."""
        retenido = Decimal("0.00")
        en_reclamo = Decimal("0.00")
        transferido = Decimal("0.00")
        movements: list[dict[str, Any]] = []

        for o in self.data.get("orders", []):
            if o["seller_handle"] != seller_handle:
                continue
            w_state = o.get("wallet_state")
            amt = Decimal(str(o["seller_gets_bob"]))
            if w_state == "Retenido":
                retenido += amt
            elif w_state == "En reclamo":
                en_reclamo += amt
            elif w_state == "Transferido":
                transferido += amt

            if w_state in ("Retenido", "En reclamo", "Transferido", "Devuelto"):
                movements.append({
                    "order_id": o["id"],
                    "product_title": o["product_title"],
                    "product_image": o["product_image"],
                    "agreed_price_bob": o["agreed_price_bob"],
                    "seller_fee_bob": o["seller_fee_bob"],
                    "shipping_bob": o["shipping_bob"],
                    "net_bob": o["seller_gets_bob"],
                    "state": w_state,
                    "date": o.get("transferred_at") or o["created_at"],
                    "transfer_id": o.get("transfer_id"),
                })

        user = self.get_user(seller_handle) or {}
        bank = user.get("bank_account", {
            "bank": "Banco Unión",
            "account_masked": "****4821",
            "holder": user.get("name", "Alex Rivera"),
            "type": "Caja de ahorro",
            "verified": True,
        })

        return {
            "seller_handle": seller_handle,
            "retenido_bob": float(round_half_up(retenido)),
            "en_reclamo_bob": float(round_half_up(en_reclamo)),
            "transferido_mes_bob": float(round_half_up(transferido)),
            "bank_account": bank,
            "movements": movements,
        }

    def add_notification(self, notif_type: str, title: str, body: str, href: str = "/pedidos") -> None:
        notifs = self.data.setdefault("notifications", [])
        nid = f"n{len(notifs) + 1}"
        notifs.insert(0, {
            "id": nid,
            "type": notif_type,
            "title": title,
            "body": body,
            "at": f"Hoy · {datetime.now().strftime('%H:%M')}",
            "group": "Hoy",
            "read": False,
            "href": href,
        })

    def add_audit(self, actor: str, action: str, target: str, detail: str) -> None:
        logs = self.data.setdefault("audit_log", [])
        logs.insert(0, {
            "id": f"log_{len(logs) + 1}",
            "actor": actor,
            "action": action,
            "target": target,
            "detail": detail,
            "at": now_label(),
        })


store = TutiStore()
