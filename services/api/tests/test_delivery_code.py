"""Código de entrega en mano: 4 dígitos, libera el pago al instante y se bloquea tras 3 intentos."""

import pytest
from fastapi.testclient import TestClient

from app.domain import rules
from app.main import app
from app.store import store

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_state():
    store.reset()
    yield
    store.reset()


def _paid_in_hand_order(product_id: str) -> dict:
    created = client.post("/api/orders", json={"product_id": product_id, "delivery_type": "en_mano"})
    assert created.status_code == 200
    order_path = created.json()["order"]["id"].lstrip("#")
    paid = client.post(f"/api/orders/{order_path}/simulate-qr-webhook")
    assert paid.status_code == 200
    return paid.json()["order"]


def _wrong(code: str) -> str:
    return f"{(int(code) + 1) % 10 ** rules.DELIVERY_CODE_DIGITS:0{rules.DELIVERY_CODE_DIGITS}d}"


def test_code_has_four_digits_and_releases_at_once():
    order = _paid_in_hand_order("P12")
    code = order["delivery_code"]
    assert len(code) == rules.DELIVERY_CODE_DIGITS and code.isdigit()

    path = order["id"].lstrip("#")
    bad = client.post(f"/api/orders/{path}/verify-delivery-code", json={"code": _wrong(code)})
    assert bad.status_code == 400

    ok = client.post(f"/api/orders/{path}/verify-delivery-code", json={"code": " ".join(code)})
    assert ok.status_code == 200
    assert ok.json()["order"]["state"] == "Liberado"
    assert store.get_product("P12")["status"] == "Vendido"


def test_code_locks_after_max_tries_and_money_stays_held():
    order = _paid_in_hand_order("P14")
    code = order["delivery_code"]
    path = order["id"].lstrip("#")

    for attempt in range(1, rules.DELIVERY_CODE_MAX_TRIES + 1):
        resp = client.post(f"/api/orders/{path}/verify-delivery-code", json={"code": _wrong(code)})
        expected = 423 if attempt == rules.DELIVERY_CODE_MAX_TRIES else 400
        assert resp.status_code == expected

    # Even the right code is refused once locked; the money is still held.
    locked = client.post(f"/api/orders/{path}/verify-delivery-code", json={"code": code})
    assert locked.status_code == 423
    held = client.get(f"/api/orders/{path}").json()
    held_order = held.get("order", held)
    assert held_order["state"] == "Pagado (retenido)"
    assert held_order["code_locked"] is True


def test_code_refused_before_payment():
    created = client.post("/api/orders", json={"product_id": "P15", "delivery_type": "en_mano"}).json()["order"]
    resp = client.post(f"/api/orders/{created['id'].lstrip('#')}/verify-delivery-code", json={"code": "0000"})
    assert resp.status_code == 409
