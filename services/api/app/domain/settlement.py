"""Adaptador de custodia (infraestructura invisible para el usuario).

Este módulo es el único punto donde el servidor se conecta con la custodia. Los usuarios
nunca ven palabras cripto; el equipo puede comprobar cada paso desde su panel.

- TUTI_SETTLEMENT=simulated (por defecto): nada sale de esta computadora. Para desarrollo y pruebas.
- TUTI_SETTLEMENT=solana: usa el programa real de chain/escrow en la red de prueba
  (TUTI_SOLANA_RPC, por defecto un validador local http://127.0.0.1:8899).
"""

from __future__ import annotations

import logging
import os
import uuid
from decimal import Decimal
from pathlib import Path
from typing import Callable, Protocol, TypedDict

from app.domain import rules
from app.domain.money import FEE_RATE

log = logging.getLogger("tuti.settlement")


class Receipt(TypedDict):
    network: str
    vault_id: str
    status: str
    tx_id: str


class Outcome(TypedDict):
    """How the team ends a claim. buyer_bob only matters for a split."""
    kind: str  # "refund" | "release" | "split"
    buyer_bob: float


class SettlementRefused(Exception):
    """The protected payment rules do not allow this step now (the message is for the person)."""


class SettlementUnavailable(Exception):
    """No answer from the protected payment: the step may or may not have gone through.
    Repeating the same step is safe; order_flow finds out what happened before any other."""

    def __init__(self) -> None:
        super().__init__("El Pago protegido no respondió. Estamos revisando si el paso se completó: vuelve a mirar en un minuto.")


class Settlement(Protocol):
    """One method per step of an order. `order` is a copy of the server's order."""

    network: str

    def prepare(self) -> None: ...
    def describe(self) -> dict: ...
    def happened(self, order: dict, step: str, args: dict) -> bool:
        """Did this step, sent earlier without getting an answer, go through?"""
    def lock(self, order: dict) -> Receipt: ...
    def release(self, order: dict) -> Receipt: ...
    def refund_by_seller(self, order: dict) -> Receipt: ...
    def cancel_late(self, order: dict) -> Receipt: ...
    def open_dispute(self, order: dict) -> Receipt: ...
    def decide(self, order: dict, outcome: Outcome, arbiter: str) -> Receipt: ...
    def appeal(self, order: dict, who: str) -> Receipt: ...
    def decide_appeal(self, order: dict, outcome: Outcome, arbiter: str) -> Receipt: ...
    def execute_decision(self, order: dict) -> Receipt: ...


# Where each step of order_flow leaves the money.
LEFT_AS = {"pay": "Funded", "release": "Released", "refund": "Refunded", "cancel_late": "Refunded", "claim": "Disputed",
           "decide": "Decided", "appeal": "Appealed", "decide_appeal": "Settled", "execute": "Settled"}


class SimulatedSettlement:
    """Same steps, nothing real behind them."""

    network = "simulado"

    def prepare(self) -> None:
        pass

    def describe(self) -> dict:
        return {"mode": "simulated", "network": self.network, "ready": True}

    def happened(self, order, step, args):
        return False  # nothing is kept outside the server

    def _receipt(self, order: dict, status: str) -> Receipt:
        return {"network": self.network, "vault_id": f"sim_{order['id']}", "status": status,
                "tx_id": f"sim_{uuid.uuid4().hex[:12]}"}

    def lock(self, order): return self._receipt(order, "Funded")
    def release(self, order): return self._receipt(order, "Released")
    def refund_by_seller(self, order): return self._receipt(order, "Refunded")
    def cancel_late(self, order): return self._receipt(order, "Refunded")
    def open_dispute(self, order): return self._receipt(order, "Disputed")
    def decide(self, order, outcome, arbiter): return self._receipt(order, "Decided")
    def appeal(self, order, who): return self._receipt(order, "Appealed")
    def decide_appeal(self, order, outcome, arbiter): return self._receipt(order, "Settled")
    def execute_decision(self, order): return self._receipt(order, "Settled")


SIMULATED = SimulatedSettlement()


class SolanaSettlement:
    """Usa el programa de chain/escrow. Solo red de prueba (devnet) o validador local."""

    def __init__(self, chain, network: str):
        self.chain = chain
        self.network = network
        self.ready = False
        self.problem = ""

    # ---- start-up ---------------------------------------------------------
    def prepare(self) -> None:
        """Creates the test currency and the program settings if they are missing."""
        if self.ready:
            return
        try:
            self.chain.setup(
                fee_bps=int(FEE_RATE * Decimal(10_000)),
                handover_secs=rules.HANDOVER_MINUTES * 60,
                appeal_secs=rules.APPEAL_MINUTES * 60,
            )
            self.ready, self.problem = True, ""
        except Exception as exc:  # shown to the team in the panel; tried again later
            self.problem = str(exc)[:300]
            log.warning("protected payment not ready: %s", self.problem)

    def describe(self) -> dict:
        from app.domain.escrow_chain import program as p

        info = {"mode": "solana", "network": self.network, "ready": self.ready, "problem": self.problem,
                "program": str(p.program_id()), "operator": str(self.chain.operator.pubkey())}
        try:
            info["operator_sol"] = self.chain.rpc.sol_balance(self.chain.operator.pubkey()) / 1e9
        except Exception:
            info["operator_sol"] = None
        return info

    # ---- order steps --------------------------------------------------------
    def _step(self, order: dict, step: str, send: Callable[[], str], args: dict | None = None) -> Receipt:
        """Sends one step once. If an earlier try already went through (the answer got lost,
        or the server restarted), it is recognised instead of repeated."""
        from app.domain.escrow_chain import program as p
        from app.domain.escrow_chain.rpc import ProgramRefused, RpcError

        if not self.ready:
            self.prepare()
        if not self.ready:
            raise SettlementUnavailable()

        def receipt(tx_id: str) -> Receipt:
            return {"network": self.network, "vault_id": str(p.escrow_pda(p.order_key(order["id"]))),
                    "status": LEFT_AS[step], "tx_id": tx_id}

        try:
            if self._went_through(order, step, args or {}):
                return receipt("")
            try:
                return receipt(send())
            except RpcError as exc:
                log.warning("step on %s failed: %s", order["id"], exc)
                if self._went_through(order, step, args or {}):
                    return receipt("")
                if isinstance(exc, ProgramRefused):
                    raise SettlementRefused("Este paso todavía no se puede hacer con el Pago protegido.") from exc
                raise
        except RpcError as exc:
            raise SettlementUnavailable() from exc

    def _went_through(self, order: dict, step: str, args: dict) -> bool:
        """The money is where this step leaves it, and a decision says the same thing."""
        now = self.chain.status(order["id"])
        if not now or now["status"] != LEFT_AS[step]:
            return False
        if step == "decide":
            same = (now["decision"] == self._outcome(args["outcome"]).encode()
                    and now["decided_by"] == self.chain.arbiter(args["arbiter"]).pubkey())
        elif step == "decide_appeal":
            same = now["final_outcome"] == self._outcome(args["outcome"]).encode()
        else:
            same = True
        if not same:
            raise SettlementRefused("Este reclamo ya tiene otra decisión anotada.")
        return True

    def happened(self, order, step, args):
        from app.domain.escrow_chain.rpc import RpcError

        try:
            return self._went_through(order, step, args)
        except RpcError as exc:
            raise SettlementUnavailable() from exc

    @staticmethod
    def _outcome(outcome: Outcome):
        from app.domain.escrow_chain import program as p
        from app.domain.escrow_chain.chain import to_centavos

        if outcome["kind"] == "split":
            return p.split(to_centavos(outcome["buyer_bob"]))
        return p.REFUND if outcome["kind"] == "refund" else p.RELEASE

    def lock(self, order):
        from app.domain.escrow_chain.chain import to_centavos

        price, shipping = to_centavos(order["agreed_price_bob"]), to_centavos(order["shipping_bob"])
        return self._step(order, "pay",
                          lambda: self.chain.open(order["id"], order["buyer_id"], order["seller_id"], price, shipping))

    def _by(self, name: str, order: dict, step: str) -> Receipt:
        send = getattr(self.chain, name)
        return self._step(order, step, lambda: send(order["id"], order["buyer_id"], order["seller_id"]))

    def release(self, order): return self._by("release", order, "release")
    def refund_by_seller(self, order): return self._by("refund_by_seller", order, "refund")
    def cancel_late(self, order): return self._by("cancel_late", order, "cancel_late")
    def execute_decision(self, order): return self._by("execute_decision", order, "execute")

    def open_dispute(self, order):
        return self._step(order, "claim", lambda: self.chain.open_dispute(order["id"], order["buyer_id"]))

    def decide(self, order, outcome, arbiter):
        return self._step(order, "decide", lambda: self.chain.decide(order["id"], arbiter, self._outcome(outcome)),
                          {"outcome": outcome, "arbiter": arbiter})

    def appeal(self, order, who):
        return self._step(order, "appeal", lambda: self.chain.appeal(order["id"], who))

    def decide_appeal(self, order, outcome, arbiter):
        return self._step(order, "decide_appeal", lambda: self.chain.decide_appeal(
            order["id"], order["buyer_id"], order["seller_id"], arbiter, self._outcome(outcome)), {"outcome": outcome})


def build_settlement() -> Settlement:
    mode = os.environ.get("TUTI_SETTLEMENT") or "simulated"
    if mode == "simulated":
        return SIMULATED
    if mode == "solana":
        from app.domain.escrow_chain.chain import EscrowChain
        from app.domain.escrow_chain.keys import KeyStore, SecretKeys
        from app.domain.escrow_chain.rpc import Rpc

        url = os.environ.get("TUTI_SOLANA_RPC") or "http://127.0.0.1:8899"
        if "mainnet" in url:
            raise ValueError("Tuti only runs on Solana test networks")
        root = Path(__file__).resolve().parents[4]
        keys_file = os.environ.get("TUTI_ESCROW_KEYS")
        secret = os.environ.get("TUTI_SECRET", "").strip()
        keys = SecretKeys(secret) if secret and not keys_file else KeyStore(
            keys_file or root / "data" / "runtime" / "escrow_keys.json")
        network = "devnet" if "devnet" in url else "local"
        return SolanaSettlement(EscrowChain(Rpc(url), keys), network)
    raise ValueError(f"TUTI_SETTLEMENT must be 'simulated' or 'solana', got {mode!r}")


settlement = build_settlement()
