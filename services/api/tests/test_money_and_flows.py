"""Pruebas de reglas monetarias, billetera, chat, ofertas, QR webhook y reclamos."""

import pytest
from fastapi.testclient import TestClient

from app.domain.money import calculate_order_amounts, format_bs_card, format_bs_exact
from app.main import app
from app.store import store

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_state():
    store.reset()
    yield
    store.reset()


@pytest.mark.parametrize(
    "price,shipping,fee,buyer_pays,seller_gets,tuti_earns",
    [
        (45, 0, 0.23, 45.23, 44.77, 0.46),
        (85, 0, 0.43, 85.43, 84.57, 0.86),
        (160, 10, 0.80, 170.80, 169.20, 1.60),
        (220, 0, 1.10, 221.10, 218.90, 2.20),
        (280, 0, 1.40, 281.40, 278.60, 2.80),
        (320, 15, 1.60, 336.60, 333.40, 3.20),
        (450, 0, 2.25, 452.25, 447.75, 4.50),
    ],
)
def test_money_reference_table(price, shipping, fee, buyer_pays, seller_gets, tuti_earns):
    res = calculate_order_amounts(price, shipping)
    assert res["buyer_fee_bob"] == fee
    assert res["seller_fee_bob"] == fee
    assert res["buyer_pays_bob"] == buyer_pays
    assert res["seller_gets_bob"] == seller_gets
    assert res["tuti_earns_bob"] == tuti_earns


def test_bs_formatting():
    assert format_bs_card(280) == "Bs 280"
    assert format_bs_card(1250) == "Bs 1.250"
    assert format_bs_exact(281.4) == "Bs 281,40"
    assert format_bs_exact(1250) == "Bs 1.250,00"


def test_alex_wallet_reconciles_seed_numbers():
    resp = client.get("/api/wallet")
    assert resp.status_code == 200
    data = resp.json()
    # 502.60 from older sales + 189.05 held for the in-person sale #TT-1045 (seller types the code)
    assert data["retenido_bob"] == 691.65
    assert data["en_reclamo_bob"] == 0.0
    assert data["transferido_mes_bob"] == 303.47
    assert data["bank_account"]["bank"] == "Banco Unión"
    assert data["bank_account"]["account_masked"] == "****4821"


def test_chat_blocks_contact_before_payment():
    resp = client.post("/api/threads/th_p9_maya/messages", json={"text": "Escribime al 70000001 por WhatsApp"})
    assert resp.status_code == 400
    assert "después del pago" in resp.json()["detail"]

    ok = client.post("/api/threads/th_p9_maya/messages", json={"text": "¿Dónde entregas en Sirari?"})
    assert ok.status_code == 200


def test_offer_haggling_and_qr_checkout_flow():
    # 1. Oferta menor al 50% debe fallar
    bad = client.post("/api/threads/th_p9_maya/offers", json={"amount_bob": 50})
    assert bad.status_code == 400

    # 2. Oferta válida sobre P9 (Bs 180 -> oferta Bs 160)
    ok_offer = client.post("/api/threads/th_p9_maya/offers", json={"amount_bob": 160})
    assert ok_offer.status_code == 200
    offer_id = ok_offer.json()["offer"]["offer_id"]

    # 3. Aceptar oferta reserva el producto
    acc = client.post(f"/api/threads/th_p9_maya/offers/{offer_id}/respond", json={"action": "accept"})
    assert acc.status_code == 200
    assert acc.json()["thread"]["agreed_price_bob"] == 160

    # 4. Crear orden con envío Bs 10 -> total 170.80
    ord_resp = client.post(
        "/api/orders",
        json={"product_id": "P9", "delivery_type": "envio", "agreed_price_bob": 160, "address_text": "Equipetrol"},
    )
    assert ord_resp.status_code == 200
    order = ord_resp.json()["order"]
    assert order["buyer_paid_bob"] == 170.80
    assert order["seller_gets_bob"] == 169.20
    assert order["state"] == "Esperando pago"

    # 5. Simular webhook QR -> Pagado (retenido)
    wh = client.post(f"/api/orders/{order['id'].lstrip('#')}/simulate-qr-webhook")
    assert wh.status_code == 200
    paid_order = wh.json()["order"]
    assert paid_order["state"] == "Pagado (retenido)"
    assert paid_order["settlement"]["status"] == "LOCKED"

    # 6. Despacho y confirmación de recepción -> Liberado / Transferido
    disp = client.post(f"/api/orders/{order['id'].lstrip('#')}/dispatch", json={"courier_note": "Moto"})
    assert disp.status_code == 200
    rel = client.post(f"/api/orders/{order['id'].lstrip('#')}/confirm-receipt")
    assert rel.status_code == 200
    assert rel.json()["order"]["state"] == "Liberado"
    assert rel.json()["order"]["wallet_state"] == "Transferido"
