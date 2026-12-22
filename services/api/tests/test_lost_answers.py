"""Qué pasa cuando el Pago protegido no contesta: el dinero y el pedido siempre terminan iguales.

A pretend network that moves the money but loses the answer, and one that fails to save.
"""

import pytest

from app.domain import order_flow
from app.domain.settlement import LEFT_AS, SettlementUnavailable, settlement
from app.store import store
from tests.conftest import http, publish, team


@pytest.fixture
def network(monkeypatch):
    """Remembers the last step it did. network.lose = True: it does it, but nobody hears back."""

    class Network:
        lose = False
        arrives = True
        did = None

    def went_through(order, step, args):
        did = Network.did
        return bool(did) and did["step"] == step and did["args"] == args

    def wrap(method, step):
        real = getattr(settlement, method)

        def call(order, *args):
            sent = {"step": step, "args": order["pending"]["args"]}
            if Network.did != sent and Network.arrives:
                Network.did = sent
            if Network.lose:
                raise SettlementUnavailable()
            return real(order, *args)

        monkeypatch.setattr(settlement, method, call, raising=False)

    for method, step in {"lock": "pay", "release": "release", "open_dispute": "claim", "decide": "decide",
                         "decide_appeal": "decide_appeal"}.items():
        assert step in LEFT_AS
        wrap(method, step)
    monkeypatch.setattr(settlement, "happened", went_through, raising=False)
    return Network


@pytest.fixture
def order(buyer, seller) -> dict:
    return buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]


def state(who, order) -> str:
    return who.get(f"/orders/{order['id']}")["order"]["state"]


def test_paid_but_the_answer_was_lost(network, buyer, order):
    network.lose = True
    buyer.post(f"/orders/{order['id']}/test-payment", ok=503)
    network.lose = False
    buyer.post(f"/orders/{order['id']}/cancel", ok=409)  # it looks first: the money is in
    assert state(buyer, order) == "Pagado (retenido)"


def test_the_deadlines_round_picks_up_a_lost_payment(network, buyer, order):
    network.lose = True
    buyer.post(f"/orders/{order['id']}/test-payment", ok=503)
    network.lose = False
    order_flow.run_deadlines(at=order["qr_expires_ts"] + 60)
    assert state(buyer, order) == "Pagado (retenido)"


def test_a_payment_that_never_arrived_expires_only_when_it_is_sure(network, buyer, order):
    network.lose, network.arrives = True, False
    buyer.post(f"/orders/{order['id']}/test-payment", ok=503)
    late = order["qr_expires_ts"] + 60
    order_flow.run_deadlines(at=late)
    assert state(buyer, order) == "Esperando pago"  # it could still arrive
    store.get_order(order["id"])["pending"]["ts"] -= order_flow.PENDING_SECONDS
    order_flow.run_deadlines(at=late)
    order_flow.run_deadlines(at=late)
    assert state(buyer, order) == "Expirado"


def test_a_lost_decision_cannot_be_replaced_by_another(network, buyer, seller, order):
    buyer.post(f"/orders/{order['id']}/test-payment")
    claim = buyer.post("/claims", {"order_id": order["id"], "reason": "No funciona", "description": "No enciende con ningún cable."})["claim"]
    seller.post(f"/claims/{claim['id']}/answer", {"message": "Funcionaba al entregarlo."})
    path, ana = f"/admin/claims/{claim['id']}/decide", team("ana")
    network.lose = True
    ana.post(path, {"kind": "release", "explanation": "Las fotos muestran que funciona."}, ok=503)
    network.lose = False
    ana.post(path, {"kind": "refund", "explanation": "Mejor devolver todo."}, ok=409)
    assert buyer.get(f"/claims/{claim['id']}")["claim"]["decision"] == "Pagar al vendedor"


def test_a_request_that_breaks_leaves_nothing_behind(buyer, seller, monkeypatch):
    chat = f"/threads/{buyer.post('/threads/start', {'product_id': publish(seller)['id']})['thread']['id']}"
    raw = buyer.headers | {"Content-Type": "application/json"}
    assert http.post(f"/api{chat}/offers", content='{"amount_bob":NaN}', headers=raw).status_code == 422
    sent = http.post(f"/api{chat}/messages", content=r'{"text":"Hola\u0000 \ud800¿está?"}'.encode(), headers=raw)
    assert sent.json()["message"]["text"] == "Hola ¿está?"

    with monkeypatch.context() as broken:
        broken.setattr(store.backend, "write", lambda doc: 1 / 0)
        with pytest.raises(ZeroDivisionError):
            buyer.post(f"{chat}/messages", {"text": "Esto no se guardó"})
    assert [m["text"] for m in seller.get(chat)["messages"]] == ["Hola ¿está?"]


def test_years_and_models_are_not_phones():
    from app.store import contains_contact_info

    for fine in ("Modelo 2024-2025", "Es buen.bonito y barato", "Memoria 128 GB, 8 GB de RAM", "Costó Bs 1.250,00"):
        assert not contains_contact_info(fine), fine
    for contact in ("70000001", "llama al 7 000-00 01", "+591 70000001", "59170000001", "5 70000001", "33456789", "mi.sitio.com.bo", "a@b.co"):
        assert contains_contact_info(contact), contact
