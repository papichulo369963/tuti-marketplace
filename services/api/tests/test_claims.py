"""Reclamos: respuesta, decisión, apelación por otra persona y plazos."""

import pytest

from app.domain.order_flow import run_deadlines
from app.store import store
from tests.conftest import publish, register, team

WHY = {"explanation": "Las fotos muestran la rotura."}


@pytest.fixture
def claim(buyer, held) -> dict:
    return buyer.post("/claims", {"order_id": held["id"], "reason": "No funciona",
                                  "description": "No enciende, probé con dos cargadores."})["claim"]


def answered(seller, claim):
    seller.post(f"/claims/{claim['id']}/answer", {"message": "Cuando lo entregué encendía bien."})


def state(buyer, held) -> str:
    return buyer.get(f"/orders/{held['id']}")["order"]["state"]


def test_claim_freezes_the_money(buyer, seller, held, claim):
    assert state(buyer, held) == "En reclamo"
    seller.post(f"/orders/{held['id']}/delivery-code", {"code": held["delivery_code"]}, ok=409)
    register("70055555", "Curioso Paz").get(f"/claims/{claim['id']}", ok=404)


def test_no_answer_means_refund(buyer, seller, held, claim):
    run_deadlines(claim["answer_deadline_ts"] + 1)
    assert state(buyer, held) == "Decidido"
    run_deadlines(store.get_order(held["id"])["appeal_deadline_ts"] + 60)
    assert state(buyer, held) == "Devuelto"


def test_the_two_can_settle_it_themselves(buyer, seller, held, claim):
    assert seller.post(f"/orders/{held['id']}/refund")["order"]["state"] == "Devuelto"
    assert buyer.get(f"/claims/{claim['id']}")["claim"]["status"] == "Cerrado"


def test_split_is_paid_after_the_window_with_no_fee(buyer, seller, held, claim):
    ana = team("ana")
    decision = {"kind": "split", "buyer_bob": 100, **WHY}
    ana.post(f"/admin/claims/{claim['id']}/decide", decision, ok=409)  # the seller still has time
    answered(seller, claim)
    ana.post(f"/admin/claims/{claim['id']}/decide", decision | {"buyer_bob": 999}, ok=400)
    ana.post(f"/admin/claims/{claim['id']}/decide", decision)
    run_deadlines()
    assert state(buyer, held) == "Decidido"
    run_deadlines(store.get_order(held["id"])["appeal_deadline_ts"] + 60)
    order = buyer.get(f"/orders/{held['id']}")["order"]
    assert order["state"] == "Reembolso parcial"
    assert order["final"] == {"buyer_gets_bob": 100, "seller_gets_bob": 181.4}


def test_appeal_is_decided_once_by_someone_else(buyer, seller, held, claim):
    ana, luis = team("ana"), team("luis")
    answered(seller, claim)
    path = f"/admin/claims/{claim['id']}"
    ana.post(f"{path}/decide", {"kind": "release", **WHY})
    buyer.post(f"/claims/{claim['id']}/appeal", {"reason": "No miraron mi segunda foto."})
    seller.post(f"/claims/{claim['id']}/appeal", {"reason": "Yo también apelo esto."}, ok=409)
    ana.post(f"{path}/decide-appeal", {"kind": "refund", **WHY}, ok=403)
    luis.post(f"{path}/decide-appeal", {"kind": "refund", **WHY})
    assert state(buyer, held) == "Devuelto"
    claim_seen = buyer.get(f"/claims/{claim['id']}")["claim"]
    assert not any("decided_by" in k or v in ("ana", "luis") for k, v in claim_seen.items() if k != "messages")  # people do not see who decided
    assert [row["action"] for row in ana.get("/admin/log")["log"]][:2] == ["Dinero devuelto", "Apelación decidida"]


def test_late_appeal_is_refused(buyer, seller, held, claim):
    answered(seller, claim)
    team("ana").post(f"/admin/claims/{claim['id']}/decide", {"kind": "release", **WHY})
    store.get_order(held["id"])["appeal_deadline_ts"] = 1
    buyer.post(f"/claims/{claim['id']}/appeal", {"reason": "Llego tarde con esto."}, ok=409)


def test_wrong_team_password():
    from tests.conftest import http

    assert http.post("/api/admin/login", json={"name": "ana", "password": "x"}).status_code == 400
    assert http.post("/api/admin/login", json={"name": "nadie", "password": ""}).status_code == 400


def test_suspended_person_only_finishes_their_orders(buyer, seller, held):
    other = publish(seller)
    team("ana").post(f"/admin/people/{buyer.handle}/block", {"blocked": True})
    buyer.post("/orders", {"product_id": other["id"]}, ok=403)
    buyer.post("/threads/start", {"product_id": other["id"]}, ok=403)
    code = buyer.get(f"/orders/{held['id']}")["order"]["delivery_code"]
    seller.post(f"/orders/{held['id']}/delivery-code", {"code": code})


def test_a_product_with_a_claim_or_a_suspended_seller_does_not_go_back_on_sale(buyer, seller, held, claim):
    seller.post(f"/orders/{held['id']}/refund")
    assert seller.get(f"/products/{held['product_id']}")["product"]["status"] == "Pausado"
    order = buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]
    team("ana").post(f"/admin/people/{seller.handle}/block", {"blocked": True})
    buyer.post(f"/orders/{order['id']}/cancel")
    assert seller.get(f"/products/{order['product_id']}")["product"]["status"] == "Pausado"
