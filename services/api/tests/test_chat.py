"""Chat y ofertas entre dos personas."""

import time

from app.domain.order_flow import run_deadlines
from app.persistence import StorageUnavailable
from app.store import contains_contact_info, store
from tests.conftest import publish, register


def start(buyer, seller, **changes):
    p = publish(seller, **changes)
    return p, f"/threads/{buyer.post('/threads/start', {'product_id': p['id']})['thread']['id']}"


def test_messages_unread_and_privacy(buyer, seller):
    _, chat = start(buyer, seller)
    assert seller.get("/threads")["threads"] == []  # nothing written yet
    buyer.post(f"{chat}/messages", {"text": "¿Dónde entregas?"})
    assert seller.get("/auth/me")["unread_chats"] == 1
    assert seller.get(chat)["messages"][0]["text"] == "¿Dónde entregas?"
    assert seller.get("/auth/me")["unread_chats"] == 0
    register("70055555", "Curioso Paz").get(chat, ok=404)


def test_contact_details_only_after_paying(buyer, seller):
    p, chat = start(buyer, seller)
    buyer.post(f"{chat}/messages", {"text": "Escribime al 70000001"}, ok=400)
    order = buyer.post("/orders", {"product_id": p["id"]})["order"]
    buyer.post(f"/orders/{order['id']}/test-payment")
    buyer.post(f"{chat}/messages", {"text": "Escribime al 70000001"})


def test_haggling_sets_the_price_of_the_order(buyer, seller):
    p, chat = start(buyer, seller, price=280)
    buyer.post(f"{chat}/offers", {"amount_bob": 100}, ok=400)  # under half
    offer = buyer.post(f"{chat}/offers", {"amount_bob": 200})["message"]
    buyer.post(f"{chat}/offers/{offer['id']}/respond", {"action": "accept"}, ok=403)  # not your own
    counter = seller.post(f"{chat}/offers", {"amount_bob": 240})["message"]
    buyer.post(f"{chat}/offers/{counter['id']}/respond", {"action": "accept"})

    other = register("70055555", "Otro Comprador")
    other.post("/orders", {"product_id": p["id"]}, ok=409)  # reserved for the buyer
    assert buyer.get(f"/products/{p['id']}")["product"]["buyer_total_bob"] == 241.2
    # A price sent by the app is ignored.
    order = buyer.post("/orders", {"product_id": p["id"], "agreed_price_bob": 20})["order"]
    assert order["agreed_price_bob"] == 240 and order["buyer_paid_bob"] == 241.2


def test_unpaid_offer_frees_the_product_but_a_paid_one_does_not(buyer, seller):
    p, chat = start(buyer, seller)
    offer = buyer.post(f"{chat}/offers", {"amount_bob": 200})["message"]
    seller.post(f"{chat}/offers/{offer['id']}/respond", {"action": "accept"})
    later = int(time.time()) + 3 * 3600
    run_deadlines(later)
    assert store.get_product(p["id"])["status"] == "Activo"

    offer = buyer.post(f"{chat}/offers", {"amount_bob": 210})["message"]
    seller.post(f"{chat}/offers/{offer['id']}/respond", {"action": "accept"})
    order = buyer.post("/orders", {"product_id": p["id"]})["order"]
    buyer.post(f"/orders/{order['id']}/test-payment")
    run_deadlines(later)
    assert store.get_product(p["id"])["status"] == "Reservado"


def test_contact_details_in_disguise():
    spoken = "siete cero uno dos tres cuatro cinco seis"
    for text in (f"Llámame: {spoken}", "insta: @tienda_scz", "busca @mitienda"):
        assert contains_contact_info(text), text
    for text in ("Tengo dos, tres o cuatro colores", "Quedamos @ las 5", "Uno para mi mamá y dos para mí"):
        assert not contains_contact_info(text), text


def test_a_database_that_does_not_answer_is_explained(buyer, monkeypatch):
    def down(_doc: str) -> None:
        raise StorageUnavailable("Tuti no pudo guardar en este momento.")

    monkeypatch.setattr(store.backend, "write", down)
    answer = buyer.post("/products/P1/save", ok=503)
    assert "guardar" in answer["detail"]
