"""The server against the real program, on a local Solana validator.

Runs only when TUTI_SOLANA_RPC points to a validator that has the program loaded
(the CI job "Pago protegido en Solana" starts one). Keys are created for the test and thrown away.
"""

import json
import os
import time
import uuid
from pathlib import Path

import pytest

from app.domain.escrow_chain import program as p
from app.domain.escrow_chain.chain import EscrowChain
from app.domain.escrow_chain.keys import KeyStore
from app.domain.escrow_chain.rpc import Rpc, RpcError

RPC = os.environ.get("TUTI_SOLANA_RPC")
IDL = Path(__file__).resolve().parents[3] / "chain" / "escrow" / "idl" / "tuti_escrow.json"
WINDOW = 4  # seconds: hand-over and appeal windows are short so the test can wait them out

needs_validator = pytest.mark.skipif(not RPC, reason="TUTI_SOLANA_RPC not set: no local validator")


def test_instruction_names_match_the_program_description():
    idl = json.loads(IDL.read_text())
    assert idl["address"] == p.DEFAULT_PROGRAM_ID
    for ix in idl["instructions"]:
        assert list(p.discriminator(ix["name"])) == ix["discriminator"], ix["name"]


def test_outcome_encoding():
    assert p.REFUND.encode() == b"\x00"
    assert p.RELEASE.encode() == b"\x01"
    assert p.split(10_000).encode() == b"\x02" + (10_000).to_bytes(8, "little")


@pytest.fixture(scope="module")
def chain():
    # Same keys on every run against the same validator, since its settings can be created only once.
    # TUTI_ESCROW_KEYS lets the devnet run supply its funded server key.
    keys = KeyStore(os.environ.get("TUTI_ESCROW_KEYS", "/tmp/tuti-escrow-test-keys.json"))
    c = EscrowChain(Rpc(RPC), keys)
    c.setup(fee_bps=50, handover_secs=WINDOW, appeal_secs=WINDOW)
    return c


def new_order() -> tuple[str, str, str]:
    tag = uuid.uuid4().hex[:8]
    return f"#T-{tag}", f"@buyer{tag}", f"@seller{tag}"


PRICE, FEE = 28_000, 140  # Bs 280,00 and Bs 1,40 in centavos


@needs_validator
def test_buyer_confirms_and_seller_is_paid(chain):
    order, buyer, seller = new_order()
    fees_before = chain.fee_balance()
    chain.open(order, buyer, seller, PRICE)
    assert chain.status(order)["status"] == "Funded"
    assert chain.status(order)["total"] == PRICE + FEE
    with pytest.raises(RpcError):
        chain.release(order, seller, buyer)  # the seller cannot release for himself
    chain.release(order, buyer, seller)
    assert chain.status(order)["status"] == "Released"
    assert chain.balance_of(seller) == PRICE - FEE
    assert chain.fee_balance() - fees_before == 2 * FEE


@needs_validator
def test_late_cancel_only_after_the_deadline(chain):
    order, buyer, seller = new_order()
    chain.open(order, buyer, seller, PRICE)
    with pytest.raises(RpcError):
        chain.cancel_late(order, buyer, seller)
    time.sleep(WINDOW + 2)
    chain.cancel_late(order, buyer, seller)
    assert chain.balance_of(buyer) == PRICE + FEE


@needs_validator
def test_claim_decision_and_appeal_by_another_team_member(chain):
    order, buyer, seller = new_order()
    chain.open(order, buyer, seller, PRICE)
    chain.open_dispute(order, buyer)
    chain.decide(order, "team:1", p.RELEASE)
    with pytest.raises(RpcError):
        chain.release(order, buyer, seller)  # already in the team's hands
    chain.appeal(order, buyer)
    with pytest.raises(RpcError):
        chain.decide_appeal(order, buyer, seller, "team:1", p.REFUND)
    chain.decide_appeal(order, buyer, seller, "team:2", p.split(10_000))
    assert chain.status(order)["status"] == "Settled"
    assert chain.balance_of(buyer) == 10_000
    assert chain.balance_of(seller) == PRICE + FEE - 10_000


@needs_validator
def test_decision_paid_after_the_appeal_window(chain):
    order, buyer, seller = new_order()
    chain.open(order, buyer, seller, PRICE)
    chain.open_dispute(order, buyer)
    chain.decide(order, "team:1", p.REFUND)
    with pytest.raises(RpcError):
        chain.execute_decision(order, buyer, seller)
    time.sleep(WINDOW + 2)
    chain.execute_decision(order, buyer, seller)
    assert chain.balance_of(buyer) == PRICE + FEE


@needs_validator
def test_settling_during_a_claim(chain):
    order, buyer, seller = new_order()
    chain.open(order, buyer, seller, PRICE)
    chain.open_dispute(order, buyer)
    chain.refund_by_seller(order, buyer, seller)
    assert chain.balance_of(buyer) == PRICE + FEE


# ---- The app's own routes, with the real program underneath --------------------------------------

@pytest.fixture
def real_payment(chain, monkeypatch):
    from app.domain import order_flow
    from app.domain.settlement import SolanaSettlement

    adapter = SolanaSettlement(chain, "local")
    adapter.ready = True  # the fixture above already set the short windows
    monkeypatch.setattr(order_flow, "settlement", adapter)


@pytest.fixture
def paid(real_payment, buyer, seller) -> dict:
    from tests.conftest import publish

    order = buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]
    return buyer.post(f"/orders/{order['id']}/test-payment")["order"]


def ids(order: dict) -> tuple[str, str]:
    from app.store import store

    return store.get_order(order["id"])["buyer_id"], store.get_order(order["id"])["seller_id"]


@needs_validator
def test_app_purchase_with_delivery_code(chain, paid, seller):
    assert chain.status(paid["id"])["status"] == "Funded"
    assert chain.status(paid["id"])["total"] == 28_140
    seller.post(f"/orders/{paid['id']}/delivery-code", {"code": paid["delivery_code"]})
    assert chain.status(paid["id"])["status"] == "Released"
    assert chain.balance_of(ids(paid)[1]) == 27_860  # Bs 280 less the fee of Bs 1,40


@needs_validator
def test_app_claim_appeal_and_split(chain, paid, buyer, seller):
    from tests.conftest import team

    claim = buyer.post("/claims", {"order_id": paid["id"], "reason": "No funciona", "description": "No enciende para nada."})["claim"]
    seller.post(f"/claims/{claim['id']}/answer", {"message": "Encendía cuando lo entregué."})
    path = f"/admin/claims/{claim['id']}"
    team("ana").post(f"{path}/decide", {"kind": "release", "explanation": "El video muestra que funciona."})
    assert chain.status(paid["id"])["status"] == "Decided"
    buyer.post(f"/claims/{claim['id']}/appeal", {"reason": "El video es de otro equipo."})
    team("eva").post(f"{path}/decide-appeal", {"kind": "split", "buyer_bob": 100, "explanation": "Cada uno asume una parte."})
    buyer_id, seller_id = ids(paid)
    assert (chain.balance_of(buyer_id), chain.balance_of(seller_id)) == (10_000, 18_140)


@needs_validator
def test_app_pays_a_decision_nobody_appealed(chain, paid, buyer, seller):
    from app.domain.order_flow import run_deadlines
    from app.store import store

    claim = buyer.post("/claims", {"order_id": paid["id"], "reason": "No funciona", "description": "No enciende para nada."})["claim"]
    run_deadlines(claim["answer_deadline_ts"] + 1)  # the seller never answered
    assert chain.status(paid["id"])["status"] == "Decided"
    time.sleep(WINDOW + 2)
    run_deadlines(store.get_order(paid["id"])["appeal_deadline_ts"] + 60)
    assert buyer.get(f"/orders/{paid['id']}")["order"]["state"] == "Devuelto"
    assert chain.balance_of(ids(paid)[0]) == 28_140


@needs_validator
def test_nothing_changes_when_the_network_is_down(paid, seller, monkeypatch):
    from app.domain.escrow_chain.rpc import Rpc as AnyRpc

    def down(*_args, **_kwargs):
        raise RpcError("no answer")

    path = f"/orders/{paid['id']}/delivery-code"
    with monkeypatch.context() as broken:
        broken.setattr(AnyRpc, "call", down)
        seller.post(path, {"code": paid["delivery_code"]}, ok=503)
    assert seller.get(f"/orders/{paid['id']}")["order"]["state"] == "Pagado (retenido)"
    assert seller.post(path, {"code": paid["delivery_code"]})["order"]["state"] == "Liberado"


def losing_answers(monkeypatch_context):
    """The transaction reaches the network, but the server never hears that it was confirmed."""

    def lost(*_args, **_kwargs):
        monkeypatch_context.setattr(Rpc, "call", lost)  # nor can it look
        raise RpcError("the answer got lost")

    monkeypatch_context.setattr(Rpc, "confirm", lost)


@needs_validator
def test_app_never_loses_track_of_money_it_did_not_hear_about(chain, real_payment, buyer, seller, monkeypatch):
    from tests.conftest import publish, team

    order = buyer.post("/orders", {"product_id": publish(seller)["id"]})["order"]
    with monkeypatch.context() as broken:
        losing_answers(broken)
        buyer.post(f"/orders/{order['id']}/test-payment", ok=503)
    time.sleep(3)
    buyer.post(f"/orders/{order['id']}/cancel", ok=409)
    assert buyer.get(f"/orders/{order['id']}")["order"]["state"] == "Pagado (retenido)"
    assert chain.status(order["id"])["status"] == "Funded"

    claim = buyer.post("/claims", {"order_id": order["id"], "reason": "No funciona", "description": "No enciende con ningún cable."})["claim"]
    seller.post(f"/claims/{claim['id']}/answer", {"message": "Funcionaba al entregarlo."})
    path, ana, luis = f"/admin/claims/{claim['id']}", team("ana"), team("luis")
    with monkeypatch.context() as broken:
        losing_answers(broken)
        ana.post(f"{path}/decide", {"kind": "release", "explanation": "Las fotos muestran que funciona."}, ok=503)
    time.sleep(3)
    luis.post(f"{path}/decide", {"kind": "refund", "explanation": "Mejor devolver todo."}, ok=409)
    seen = buyer.get(f"/claims/{claim['id']}")["claim"]
    assert seen["status"] == "Decidido" and seen["decision"] == "Pagar al vendedor"
    on_chain = chain.status(order["id"])
    assert on_chain["decision"] == p.RELEASE.encode() and on_chain["decided_by"] == chain.arbiter("team:1").pubkey()


@needs_validator
def test_an_order_paid_while_simulated_ends_simulated(chain, held, seller, monkeypatch):
    from app.domain import order_flow
    from app.domain.settlement import SolanaSettlement

    adapter = SolanaSettlement(chain, "local")
    adapter.ready = True
    monkeypatch.setattr(order_flow, "settlement", adapter)
    seller.post(f"/orders/{held['id']}/delivery-code", {"code": held["delivery_code"]})
    assert chain.status(held["id"]) is None
