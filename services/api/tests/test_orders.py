"""Comprar y entregar: el dinero pasa de guardado a pagado solo como debe."""

import time

from app.domain import rules
from app.domain.order_flow import run_deadlines
from app.store import store
from tests.conftest import publish, register


def wrong(code: str) -> str:
    return f"{(int(code) + 1) % 10_000:04d}"


def test_full_purchase(buyer, seller, held):
    assert held["state"] == "Pagado (retenido)" and held["buyer_paid_bob"] == 281.4
    code = held["delivery_code"]
    assert len(code) == rules.DELIVERY_CODE_DIGITS and code.isdigit()
    sale = seller.get("/orders?role=seller")["orders"][0]
    assert sale["id"] == held["id"] and sale["delivery_code"] is None  # the seller must get it from the buyer
    seller.post(f"/orders/{held['id']}/delivery-code", {"code": wrong(code)}, ok=400)
    done = seller.post(f"/orders/{held['id']}/delivery-code", {"code": " ".join(code)})["order"]
    assert done["state"] == "Liberado" and done["final"]["seller_gets_bob"] == 278.6
    assert store.get_product(held["product_id"])["status"] == "Vendido"

    buyer.post(f"/orders/{held['id']}/rate", {"stars": 5, "comment": "Todo bien"})
    buyer.post(f"/orders/{held['id']}/rate", {"stars": 1}, ok=409)
    profile = buyer.get(f"/auth/users/{seller.handle}")
    assert profile["user"]["rating"] == 5.0 and profile["user"]["sales_count"] == 1


def test_each_step_belongs_to_one_person(buyer, seller, held):
    path = f"/orders/{held['id']}"
    stranger = register("70055555", "Curioso Paz")
    stranger.get(path, ok=404)
    stranger.post(f"{path}/confirm", ok=404)
    seller.post(f"{path}/confirm", ok=403)  # the seller cannot pay himself
    seller.post(f"{path}/cancel", ok=403)
    buyer.post(f"{path}/refund", ok=403)
    buyer.post(f"{path}/delivery-code", {"code": held["delivery_code"]}, ok=403)
    assert buyer.get(path)["order"]["state"] == "Pagado (retenido)"
    assert "settlement" not in buyer.get(path)["order"]


def test_code_locks_and_the_buyer_can_confirm_by_hand(buyer, seller, held):
    path = f"/orders/{held['id']}"
    for attempt in range(1, rules.DELIVERY_CODE_MAX_TRIES + 1):
        seller.post(f"{path}/delivery-code", {"code": wrong(held["delivery_code"])}, ok=423 if attempt == 3 else 400)
    seller.post(f"{path}/delivery-code", {"code": held["delivery_code"]}, ok=423)
    assert buyer.post(f"{path}/confirm")["order"]["state"] == "Liberado"


def test_paying_twice_changes_nothing(buyer, held):
    again = buyer.post(f"/orders/{held['id']}/test-payment")["order"]
    assert again["delivery_code"] == held["delivery_code"]


def test_cannot_buy_your_own_or_a_taken_product(buyer, seller, held):
    seller.post("/orders", {"product_id": publish(seller)["id"]}, ok=400)
    register("70055555", "Otro Comprador").post("/orders", {"product_id": held["product_id"]}, ok=409)


def test_unpaid_qr_expires_and_frees_the_product(buyer, seller):
    order = buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]
    run_deadlines(order["qr_expires_ts"] + 1)
    assert buyer.get(f"/orders/{order['id']}")["order"]["state"] == "Expirado"
    buyer.post(f"/orders/{order['id']}/test-payment", ok=409)
    assert store.get_product(order["product_id"])["status"] == "Activo"


def test_buyer_cancels_only_when_the_seller_is_late(buyer, held):
    buyer.post(f"/orders/{held['id']}/cancel", ok=409)
    store.get_order(held["id"])["handover_deadline_ts"] = int(time.time()) - 60
    assert buyer.get(f"/orders/{held['id']}")["order"]["can_cancel_late"]
    order = buyer.post(f"/orders/{held['id']}/cancel")["order"]
    assert order["state"] == "Devuelto" and order["final"]["buyer_gets_bob"] == 281.4


def test_seller_gives_the_money_back(buyer, seller, held):
    assert seller.post(f"/orders/{held['id']}/refund")["order"]["state"] == "Devuelto"
    assert store.get_product(held["product_id"])["status"] == "Activo"
    assert buyer.get("/notifications")["notifications"][0]["title"] == "El vendedor devolvió el dinero"
