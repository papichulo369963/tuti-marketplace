"""Shared by every test: a throwaway data folder, a team of three and two people."""

import base64
import io
import os
import tempfile

# Must be set before the app is imported.
os.environ["TUTI_STATE_PATH"] = os.path.join(tempfile.mkdtemp(prefix="tuti-test-"), "state.json")
os.environ["TUTI_TEAM"] = "ana:clave-ana,luis:clave-luis,eva:clave-eva"
os.environ.setdefault("TUTI_SECRET", "only-for-tests")
os.environ.pop("DATABASE_URL", None)

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.security import tries
from app.store import store

http = TestClient(app)


class Person:
    """Someone using the app: every call goes with their session."""

    def __init__(self, token: str, handle: str = ""):
        self.headers = {"Authorization": f"Bearer {token}"}
        self.handle = handle

    def get(self, path: str, ok: int = 200):
        return self._check(http.get(f"/api{path}", headers=self.headers), ok)

    def post(self, path: str, body: dict | None = None, ok: int = 200):
        return self._check(http.post(f"/api{path}", json=body or {}, headers=self.headers), ok)

    def patch(self, path: str, body: dict, ok: int = 200):
        return self._check(http.patch(f"/api{path}", json=body, headers=self.headers), ok)

    @staticmethod
    def _check(res, ok: int):
        assert res.status_code == ok, f"{res.status_code}: {res.text}"
        return res.json()


def register(phone: str, name: str) -> Person:
    res = http.post("/api/auth/register", json={"phone": phone, "pin": "274913", "name": name, "zone": "Equipetrol"})
    assert res.status_code == 200, res.text
    return Person(res.json()["token"], res.json()["user"]["handle"])


def team(name: str) -> Person:
    res = http.post("/api/admin/login", json={"name": name, "password": f"clave-{name}"})
    assert res.status_code == 200, res.text
    return Person(res.json()["token"], name)


def photo_data() -> str:
    out = io.BytesIO()
    Image.new("RGB", (40, 30), "red").save(out, "PNG")
    return base64.b64encode(out.getvalue()).decode()


def publish(seller: Person, price: float = 280, **changes) -> dict:
    photos = [seller.post("/images", {"data": photo_data()})["url"] for _ in range(3)]
    body = {"title": "Audífonos JBL", "category": "Audio", "condition": "Nuevo", "price_bob": price,
            "zone": "Sirari", "description": "Suenan muy bien, en caja.", "images": photos} | changes
    return seller.post("/products", body)["product"]


@pytest.fixture(autouse=True)
def fresh_data():
    store.reset()
    tries._wrong.clear()
    yield


@pytest.fixture
def buyer() -> Person:
    return register("70011111", "Carla Suárez")


@pytest.fixture
def seller() -> Person:
    return register("70022222", "Alex Rivera Paz")


@pytest.fixture
def held(buyer, seller) -> dict:
    """An order already paid: the money is in the protected payment."""
    order = buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]
    return buyer.post(f"/orders/{order['id']}/test-payment")["order"]
