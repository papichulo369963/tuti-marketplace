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
WINDOW = 2  # seconds: hand-over and appeal windows are short so the test can wait them out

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
    with pytest.raises(RpcError):
        chain.release(order, buyer, seller)  # frozen
    chain.decide(order, "team:1", p.RELEASE)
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
def test_app_checkout_uses_the_program(chain, monkeypatch):
    """The same screens as always: pay by QR, confirm receipt. Underneath, the real program."""
    from fastapi.testclient import TestClient

    from app.domain.settlement import SolanaEscrowAdapter
    from app.main import app
    from app.routers import admin, claims, orders
    from app.store import store

    adapter = SolanaEscrowAdapter(chain)
    for module in (orders, admin, claims):
        monkeypatch.setattr(module, "settlement_adapter", adapter)
    store.reset()
    client = TestClient(app)

    created = client.post("/api/orders", json={"product_id": "P9", "delivery_type": "envio",
                                               "agreed_price_bob": 160, "address_text": "Equipetrol"})
    order = store.get_order(created.json()["order"]["id"])
    # Unique id on this validator: tests may run more than once against it.
    order["id"] = f"#TT-{uuid.uuid4().hex[:6]}"
    store.save()
    oid = order["id"].lstrip("#")
    seller_before = chain.balance_of(order["seller_handle"])

    paid = client.post(f"/api/orders/{oid}/simulate-qr-webhook").json()["order"]
    assert paid["settlement"]["status"] == "LOCKED"
    assert paid["settlement"]["network"] == "solana-localnet"
    assert chain.status(order["id"])["total"] == 17_080  # Bs 170,80: price 160 + fee 0,80 + shipping 10

    client.post(f"/api/orders/{oid}/dispatch", json={"courier_note": "Moto"})
    done = client.post(f"/api/orders/{oid}/confirm-receipt").json()["order"]
    assert done["state"] == "Liberado"
    assert chain.status(order["id"])["status"] == "Released"
    assert chain.balance_of(order["seller_handle"]) - seller_before == 16_920  # Bs 169,20
    store.reset()
