"""Quién está usando la app: PIN, sesiones y cuentas del equipo."""

from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
import threading
import time

from fastapi import Depends, Header, HTTPException

from app.domain import rules
from app.store import STATE_PATH, store


def _server_secret() -> str:
    """TUTI_SECRET on the hosted site; on a developer's computer, one made up and kept in data/runtime."""
    value = os.environ.get("TUTI_SECRET", "").strip()
    if value:
        return value
    path = STATE_PATH.parent / "server_secret"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(secrets.token_hex(32))
        os.chmod(path, 0o600)
    return path.read_text().strip()


SECRET = _server_secret()
_TOKEN_KEY = hashlib.sha256(f"{SECRET}|sessions".encode()).digest()


# ---- PIN ------------------------------------------------------------------

def hash_pin(pin: str) -> str:
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}${_scrypt(pin, salt).hex()}"


def check_pin(pin: str, stored: str) -> bool:
    salt, expected = stored.split("$")
    return hmac.compare_digest(_scrypt(pin, bytes.fromhex(salt)).hex(), expected)


def _scrypt(pin: str, salt: bytes) -> bytes:
    return hashlib.scrypt(pin.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)


# ---- Sessions ---------------------------------------------------------------

def make_token(kind: str, who: str, seconds: int) -> str:
    """'kind|who|expiry' signed by the server. kind is 'user' or 'team'."""
    payload = f"{kind}|{who}|{int(time.time()) + seconds}".encode()
    sign = hmac.new(_TOKEN_KEY, payload, hashlib.sha256).digest()
    return f"{_b64(payload)}.{_b64(sign)}"


def read_token(token: str, kind: str) -> str | None:
    try:
        payload, sign = (_unb64(part) for part in token.split("."))
        token_kind, who, expiry = payload.decode().split("|")
    except ValueError:
        return None
    good = hmac.compare_digest(sign, hmac.new(_TOKEN_KEY, payload, hashlib.sha256).digest())
    return who if good and token_kind == kind and int(expiry) > time.time() else None


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _bearer(authorization: str | None) -> str:
    return authorization[7:] if authorization and authorization.startswith("Bearer ") else ""


def user_token(user: dict) -> str:
    """Carries the person's session number: changing the PIN raises it and closes the others."""
    return make_token("user", f"{user['id']}:{user.get('session', 0)}", rules.SESSION_DAYS * 86_400)


def optional_user(authorization: str | None = Header(default=None)) -> str | None:
    """Handle of the person signed in, or None. People can browse without an account."""
    user_id, _, session = (read_token(_bearer(authorization), "user") or "").partition(":")
    with store.lock:
        user = next((u for u in store.data["users"] if u["id"] == user_id), None)
        return user["handle"] if user and session == str(user.get("session", 0)) else None


def current_user(authorization: str | None = Header(default=None)) -> str:
    """Handle of the person signed in; 401 sends the app to the sign-in screen."""
    handle = optional_user(authorization)
    if not handle:
        raise HTTPException(status_code=401, detail="Entra con tu celular para continuar.")
    return handle


def active_user(handle: str = Depends(current_user)) -> str:
    """For everything that starts something new. A suspended person can still enter to finish
    the orders they already have, so nobody's money gets stuck."""
    with store.lock:
        if store.get_user(handle).get("blocked"):
            raise HTTPException(status_code=403, detail="Tu cuenta está suspendida: solo puedes terminar los pedidos que ya tienes.")
    return handle


# ---- Team ---------------------------------------------------------------------
# TUTI_TEAM="ana:her password,luis:his password" (up to three; each one has a key in the
# protected payment, in this order). Without it nobody can enter the panel.

def _team() -> dict[str, str]:
    pairs = (item.partition(":") for item in os.environ.get("TUTI_TEAM", "").split(",") if ":" in item)
    return {name.strip().lower(): password.strip() for name, _, password in pairs if name.strip() and password.strip()}


TEAM = dict(list(_team().items())[:3])


def check_team_password(name: str, password: str) -> bool:
    expected = TEAM.get(name, secrets.token_hex(16))
    return hmac.compare_digest(expected.encode(), password.encode()) and name in TEAM


def arbiter_of(member: str) -> str:
    return f"team:{list(TEAM).index(member) + 1}"


def team_member(authorization: str | None = Header(default=None)) -> str:
    name = read_token(_bearer(authorization), "team")
    if not name or name not in TEAM:
        raise HTTPException(status_code=401, detail="Entra con tu cuenta del equipo.")
    return name


# ---- Wrong tries ----------------------------------------------------------------

class TryLimiter:
    """Blocks a name after too many wrong passwords. Kept in memory."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._wrong: dict[str, list[float]] = {}

    def start(self, key: str) -> None:
        """Counts the try before looking at the password, so many at once do not slip through.
        clear() forgets them when the password was right."""
        with self._lock:
            since = time.time() - rules.PIN_LOCK_MINUTES * 60
            recent = [t for t in self._wrong.get(key, []) if t > since]
            if len(recent) >= rules.PIN_MAX_TRIES:
                raise HTTPException(status_code=429, detail=f"Demasiados intentos. Prueba de nuevo en {rules.PIN_LOCK_MINUTES} minutos.")
            self._wrong[key] = [*recent, time.time()]

    def clear(self, key: str) -> None:
        self._wrong.pop(key, None)


tries = TryLimiter()
