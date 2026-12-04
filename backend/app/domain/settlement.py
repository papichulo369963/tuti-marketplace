"""Adaptador de custodia automatizada (infraestructura invisible para el usuario).

En la interfaz pública nunca se expone terminología cripto. Este módulo encapsula
el ciclo de custodia (lock, release, refund, partial_refund) permitiendo conectar
un programa on-chain (Solana) mediante variable de entorno sin cambiar los routers.
"""

import uuid
from typing import Protocol, TypedDict


class SettlementReceipt(TypedDict):
    vault_id: str
    network: str
    status: str
    tx_id: str
    detail: str


class EscrowSettlementAdapter(Protocol):
    def lock_funds(self, order_id: str, amount_bob: float) -> SettlementReceipt: ...
    def release_funds(self, order_id: str, seller_bank_masked: str, amount_bob: float) -> SettlementReceipt: ...
    def refund_funds(self, order_id: str, amount_bob: float) -> SettlementReceipt: ...
    def partial_refund(self, order_id: str, buyer_bob: float, seller_bob: float) -> SettlementReceipt: ...


class SimulatedSolanaEscrowAdapter:
    """Implementación local determinista para desarrollo y pruebas del MVP."""

    network = "solana-sim"

    def _vault_id(self, order_id: str) -> str:
        clean = order_id.replace("#", "").replace("-", "").lower()
        return f"vault_{clean}"

    def _tx_id(self, prefix: str) -> str:
        return f"sim_{prefix}_{uuid.uuid4().hex[:8]}"

    def lock_funds(self, order_id: str, amount_bob: float) -> SettlementReceipt:
        return {
            "vault_id": self._vault_id(order_id),
            "network": self.network,
            "status": "LOCKED",
            "tx_id": self._tx_id("lock"),
            "detail": f"Fondos retenidos ({amount_bob:.2f} Bs)",
        }

    def release_funds(self, order_id: str, seller_bank_masked: str, amount_bob: float) -> SettlementReceipt:
        return {
            "vault_id": self._vault_id(order_id),
            "network": self.network,
            "status": "RELEASED",
            "tx_id": self._tx_id("rel"),
            "detail": f"Liberado y transferido ({amount_bob:.2f} Bs -> {seller_bank_masked})",
        }

    def refund_funds(self, order_id: str, amount_bob: float) -> SettlementReceipt:
        return {
            "vault_id": self._vault_id(order_id),
            "network": self.network,
            "status": "REFUNDED",
            "tx_id": self._tx_id("ref"),
            "detail": f"Devuelto al comprador ({amount_bob:.2f} Bs)",
        }

    def partial_refund(self, order_id: str, buyer_bob: float, seller_bob: float) -> SettlementReceipt:
        return {
            "vault_id": self._vault_id(order_id),
            "network": self.network,
            "status": "PARTIAL_SETTLED",
            "tx_id": self._tx_id("part"),
            "detail": f"Acuerdo parcial: comprador {buyer_bob:.2f} Bs, vendedor {seller_bob:.2f} Bs",
        }


settlement_adapter = SimulatedSolanaEscrowAdapter()
