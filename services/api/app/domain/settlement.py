"""Adaptador de custodia (infraestructura invisible para el usuario).

La interfaz pública nunca muestra palabras cripto. Este módulo es el único punto
donde el servidor se conecta con la custodia:

- TUTI_SETTLEMENT=simulated (por defecto): todo ocurre en memoria, para el enlace de vista previa.
- TUTI_SETTLEMENT=solana: usa el programa real de chain/escrow en la red de prueba
  (TUTI_SOLANA_RPC, por defecto un validador local http://127.0.0.1:8899).
"""

import os
import uuid
from pathlib import Path
from typing import Protocol, TypedDict


class SettlementReceipt(TypedDict):
    vault_id: str
    network: str
    status: str
    tx_id: str
    detail: str


class SettlementRefused(Exception):
    """The protected payment rules do not allow this step right now (message is for the user)."""


class EscrowSettlementAdapter(Protocol):
    def lock_funds(self, order_id: str, amount_bob: float, order: dict | None = None) -> SettlementReceipt: ...
    def release_funds(self, order_id: str, seller_bank_masked: str, amount_bob: float, order: dict | None = None) -> SettlementReceipt: ...
    def refund_funds(self, order_id: str, amount_bob: float, order: dict | None = None, decided_by_team: bool = False) -> SettlementReceipt: ...
    def partial_refund(self, order_id: str, buyer_bob: float, seller_bob: float, order: dict | None = None) -> SettlementReceipt: ...
    def freeze(self, order_id: str, order: dict | None = None) -> SettlementReceipt: ...


def _vault_id(order_id: str) -> str:
    clean = order_id.replace("#", "").replace("-", "").lower()
    return f"vault_{clean}"


class SimulatedSolanaEscrowAdapter:
    """Implementación local determinista para desarrollo, pruebas y la vista previa."""

    network = "solana-sim"

    def _tx_id(self, prefix: str) -> str:
        return f"sim_{prefix}_{uuid.uuid4().hex[:8]}"

    def _receipt(self, order_id: str, status: str, prefix: str, detail: str) -> SettlementReceipt:
        return {"vault_id": _vault_id(order_id), "network": self.network, "status": status,
                "tx_id": self._tx_id(prefix), "detail": detail}

    def lock_funds(self, order_id, amount_bob, order=None):
        return self._receipt(order_id, "LOCKED", "lock", f"Fondos retenidos ({amount_bob:.2f} Bs)")

    def release_funds(self, order_id, seller_bank_masked, amount_bob, order=None):
        return self._receipt(order_id, "RELEASED", "rel", f"Liberado y transferido ({amount_bob:.2f} Bs -> {seller_bank_masked})")

    def refund_funds(self, order_id, amount_bob, order=None, decided_by_team=False):
        return self._receipt(order_id, "REFUNDED", "ref", f"Devuelto al comprador ({amount_bob:.2f} Bs)")

    def partial_refund(self, order_id, buyer_bob, seller_bob, order=None):
        return self._receipt(order_id, "PARTIAL_SETTLED", "part",
                             f"Acuerdo parcial: comprador {buyer_bob:.2f} Bs, vendedor {seller_bob:.2f} Bs")

    def freeze(self, order_id, order=None):
        return self._receipt(order_id, "FROZEN", "frz", "Pago congelado por reclamo")


class SolanaEscrowAdapter:
    """Usa el programa de chain/escrow. Solo red de prueba (devnet) o validador local."""

    # Until team members sign in to the admin panel, every decision is signed as team member 1.
    default_arbiter = "team:1"

    def __init__(self, chain):
        self.chain = chain
        self.network = os.environ.get("TUTI_SOLANA_NETWORK", "solana-localnet")

    def _receipt(self, order_id: str, status: str, sig: str, detail: str) -> SettlementReceipt:
        from app.domain.escrow_chain import program as p

        return {"vault_id": str(p.escrow_pda(p.order_key(order_id))), "network": self.network,
                "status": status, "tx_id": sig, "detail": detail}

    @staticmethod
    def _parties(order: dict | None) -> tuple[str, str]:
        if not order:
            raise ValueError("the Solana adapter needs the order")
        return order["buyer_handle"], order["seller_handle"]

    def lock_funds(self, order_id, amount_bob, order=None):
        from app.domain.escrow_chain.chain import to_centavos

        buyer, seller = self._parties(order)
        price = to_centavos(order["agreed_price_bob"])
        shipping = to_centavos(order.get("shipping_bob", 0))
        sig = self.chain.open(order_id, buyer, seller, price, shipping)
        return self._receipt(order_id, "LOCKED", sig, f"Fondos retenidos ({amount_bob:.2f} Bs)")

    def release_funds(self, order_id, seller_bank_masked, amount_bob, order=None):
        buyer, seller = self._parties(order)
        state = (self.chain.status(order_id) or {}).get("status")
        if state == "Disputed":
            from app.domain.escrow_chain import program as p

            sig = self.chain.decide(order_id, self.default_arbiter, p.RELEASE)
            return self._receipt(order_id, "DECIDED", sig, "Decidido: pagar al vendedor (plazo de apelación abierto)")
        sig = self.chain.release(order_id, buyer, seller)
        return self._receipt(order_id, "RELEASED", sig, f"Liberado ({amount_bob:.2f} Bs -> {seller_bank_masked})")

    def refund_funds(self, order_id, amount_bob, order=None, decided_by_team=False):
        from app.domain.escrow_chain import program as p
        from app.domain.escrow_chain.rpc import RpcError

        buyer, seller = self._parties(order)
        if decided_by_team:
            sig = self.chain.decide(order_id, self.default_arbiter, p.REFUND)
            return self._receipt(order_id, "DECIDED", sig, "Decidido: devolver al comprador (plazo de apelación abierto)")
        try:
            sig = self.chain.cancel_late(order_id, buyer, seller)
        except RpcError as exc:
            raise SettlementRefused(
                "El vendedor todavía está a tiempo de entregar. Puedes cancelar cuando pase el plazo, "
                "o abrir un reclamo si hay un problema."
            ) from exc
        return self._receipt(order_id, "REFUNDED", sig, f"Devuelto al comprador ({amount_bob:.2f} Bs)")

    def partial_refund(self, order_id, buyer_bob, seller_bob, order=None):
        from app.domain.escrow_chain import program as p
        from app.domain.escrow_chain.chain import to_centavos

        sig = self.chain.decide(order_id, self.default_arbiter, p.split(to_centavos(buyer_bob)))
        return self._receipt(order_id, "DECIDED", sig,
                             f"Decidido: comprador {buyer_bob:.2f} Bs, resto al vendedor (plazo de apelación abierto)")

    def freeze(self, order_id, order=None):
        buyer, _ = self._parties(order)
        sig = self.chain.open_dispute(order_id, buyer)
        return self._receipt(order_id, "FROZEN", sig, "Pago congelado por reclamo")


def build_adapter() -> EscrowSettlementAdapter:
    mode = os.environ.get("TUTI_SETTLEMENT", "simulated")
    if mode == "simulated":
        return SimulatedSolanaEscrowAdapter()
    if mode == "solana":
        from app.domain.escrow_chain.chain import EscrowChain
        from app.domain.escrow_chain.keys import KeyStore
        from app.domain.escrow_chain.rpc import Rpc

        root = Path(__file__).resolve().parents[4]
        keys_path = os.environ.get("TUTI_ESCROW_KEYS", str(root / "data" / "runtime" / "escrow_keys.json"))
        rpc = Rpc(os.environ.get("TUTI_SOLANA_RPC", "http://127.0.0.1:8899"))
        return SolanaEscrowAdapter(EscrowChain(rpc, KeyStore(keys_path)))
    raise ValueError(f"TUTI_SETTLEMENT must be 'simulated' or 'solana', got {mode!r}")


settlement_adapter = build_adapter()
