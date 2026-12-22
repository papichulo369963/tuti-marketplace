"""Builds the program's instructions by hand (Anchor layout: 8-byte name hash + Borsh arguments).

The layout comes from chain/escrow/idl/tuti_escrow.json; a test checks they agree.
"""

import hashlib
import os
import struct
from dataclasses import dataclass

from solders.instruction import AccountMeta, Instruction
from solders.pubkey import Pubkey

# Program address on the test network. Override with TUTI_ESCROW_PROGRAM_ID after a new deployment.
DEFAULT_PROGRAM_ID = "2VYuM5w4KqmvmwYV58GXjgG1oGkf1S7VjLG3GXq1ax8U"
TOKEN_PROGRAM_ID = Pubkey.from_string("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
SYSTEM_PROGRAM_ID = Pubkey.from_string("11111111111111111111111111111111")


def program_id() -> Pubkey:
    return Pubkey.from_string(os.environ.get("TUTI_ESCROW_PROGRAM_ID", DEFAULT_PROGRAM_ID))


def discriminator(name: str) -> bytes:
    return hashlib.sha256(f"global:{name}".encode()).digest()[:8]


def order_key(order_id: str) -> bytes:
    """The order id never goes on chain, only its hash."""
    return hashlib.sha256(order_id.encode()).digest()


def config_pda() -> Pubkey:
    return Pubkey.find_program_address([b"config"], program_id())[0]


def escrow_pda(key: bytes) -> Pubkey:
    return Pubkey.find_program_address([b"escrow", key], program_id())[0]


def vault_pda(escrow: Pubkey) -> Pubkey:
    return Pubkey.find_program_address([b"vault", bytes(escrow)], program_id())[0]


# ---- Outcome of a claim -------------------------------------------------

@dataclass(frozen=True)
class Outcome:
    kind: str  # "refund" | "release" | "split"
    buyer_amount: int = 0

    def encode(self) -> bytes:
        if self.kind == "refund":
            return b"\x00"
        if self.kind == "release":
            return b"\x01"
        if self.kind == "split":
            return b"\x02" + struct.pack("<Q", self.buyer_amount)
        raise ValueError(self.kind)


REFUND = Outcome("refund")
RELEASE = Outcome("release")


def split(buyer_amount: int) -> Outcome:
    return Outcome("split", buyer_amount)


# ---- Instructions -------------------------------------------------------

def _ix(name: str, args: bytes, metas: list[AccountMeta]) -> Instruction:
    return Instruction(program_id(), discriminator(name) + args, metas)


def _m(key: Pubkey, signer: bool = False, writable: bool = False) -> AccountMeta:
    return AccountMeta(key, is_signer=signer, is_writable=writable)


def config_params(operator: Pubkey, fee_owner: Pubkey, fee_bps: int, handover_secs: int,
                  appeal_secs: int, arbiters: list[Pubkey]) -> bytes:
    padded = (arbiters + [Pubkey.default()] * 3)[:3]
    return (bytes(operator) + bytes(fee_owner) + struct.pack("<Hqq", fee_bps, handover_secs, appeal_secs)
            + b"".join(bytes(a) for a in padded))


def initialize_config(admin: Pubkey, mint: Pubkey, params: bytes) -> Instruction:
    return _ix("initialize_config", params, [
        _m(admin, True, True), _m(config_pda(), writable=True), _m(mint), _m(SYSTEM_PROGRAM_ID),
    ])


def update_config(admin: Pubkey, params: bytes) -> Instruction:
    return _ix("update_config", params, [_m(admin, True), _m(config_pda(), writable=True)])


def open_escrow(operator: Pubkey, mint: Pubkey, source: Pubkey, key: bytes, buyer: Pubkey,
                seller: Pubkey, price: int, shipping: int) -> Instruction:
    escrow = escrow_pda(key)
    args = key + bytes(buyer) + bytes(seller) + struct.pack("<QQ", price, shipping)
    return _ix("open_escrow", args, [
        _m(operator, True, True), _m(config_pda()), _m(mint), _m(source, writable=True),
        _m(escrow, writable=True), _m(vault_pda(escrow), writable=True),
        _m(TOKEN_PROGRAM_ID), _m(SYSTEM_PROGRAM_ID),
    ])


@dataclass(frozen=True)
class SettleAccounts:
    mint: Pubkey
    buyer_account: Pubkey
    seller_account: Pubkey
    fee_account: Pubkey
    operator: Pubkey


def settle(name: str, signer: Pubkey, key: bytes, acc: SettleAccounts, args: bytes = b"") -> Instruction:
    """release, refund_by_seller, cancel_late, execute_decision, decide_appeal."""
    escrow = escrow_pda(key)
    return _ix(name, args, [
        _m(signer, True), _m(config_pda()), _m(acc.mint), _m(escrow, writable=True),
        _m(vault_pda(escrow), writable=True), _m(acc.buyer_account, writable=True),
        _m(acc.seller_account, writable=True), _m(acc.fee_account, writable=True),
        _m(acc.operator, writable=True), _m(TOKEN_PROGRAM_ID),
    ])


def act(name: str, signer: Pubkey, key: bytes, args: bytes = b"") -> Instruction:
    """open_dispute, decide, appeal."""
    return _ix(name, args, [_m(signer, True), _m(config_pda()), _m(escrow_pda(key), writable=True)])


# ---- Reading an order back ---------------------------------------------

STATUSES = ["Funded", "Released", "Refunded", "Disputed", "Decided", "Appealed", "Settled"]


def _read_outcome(data: bytes, off: int) -> tuple[bytes | None, int]:
    """An optional Outcome, as the bytes Outcome.encode() gives, and where it ends."""
    if data[off] == 0:
        return None, off + 1
    end = off + 2 + (8 if data[off + 1] == 2 else 0)
    return data[off + 1:end], end


def read_escrow_status(data: bytes) -> dict:
    """Decodes the fields the server needs from an Escrow account."""
    off = 8 + 32 + 32 + 32 + 32  # discriminator, order_key, buyer, seller, mint
    price, shipping, fee, total = struct.unpack_from("<QQQQ", data, off)
    off += 32
    status = STATUSES[data[off]]
    decision, off = _read_outcome(data, off + 1 + 8 + 8)  # status, opened_at, handover_deadline
    decided_by = Pubkey.from_bytes(data[off:off + 32])
    final_outcome, _ = _read_outcome(data, off + 32 + 8 + 1)  # decided_by, appeal_deadline, appealed
    return {"price": price, "shipping": shipping, "fee_per_side": fee, "total": total, "status": status,
            "decision": decision, "decided_by": decided_by, "final_outcome": final_outcome}
