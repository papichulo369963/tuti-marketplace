"""Vender: mis anuncios y el vendedor escribe el código de entrega del comprador."""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.store import store

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_state():
    store.reset()
    yield
    store.reset()


def test_my_products_lists_own_listings_including_sold():
    resp = client.get("/api/products/mine/list")
    assert resp.status_code == 200
    items = resp.json()["products"]
    assert items and all(p["seller"]["handle"] == "@alex.rivera" for p in items)
    statuses = [p["status"] for p in items]
    assert "Vendido" in statuses and "Reservado" in statuses
    assert statuses == sorted(statuses, key=["Activo", "Reservado", "Vendido"].index)


def test_seller_types_buyer_code_on_seed_sale():
    sales = client.get("/api/orders?role=Ventas&status=Activos").json()["orders"]
    sale = next(o for o in sales if o["delivery_type"] == "en_mano" and o["delivery_code"])
    resp = client.post(f"/api/orders/{sale['id'].lstrip('#')}/verify-delivery-code", json={"code": sale["delivery_code"]})
    assert resp.status_code == 200
    assert resp.json()["order"]["state"] == "Liberado"


def test_cannot_buy_own_listing():
    resp = client.post("/api/orders", json={"product_id": "P18", "delivery_type": "en_mano"})
    assert resp.status_code == 400
