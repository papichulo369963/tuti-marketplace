"""The few SPL Token steps Tuti needs: a test currency and one token account per person.

Token accounts are created at an address derived from the server key plus a seed made from
the owner, so the server can always find them again. (The associated-token-account program is
not loaded on a plain local validator, so it is not used.)
"""

import hashlib
import struct

from solders.instruction import AccountMeta, Instruction
from solders.pubkey import Pubkey
from solders.system_program import (
    CreateAccountParams,
    CreateAccountWithSeedParams,
    create_account,
    create_account_with_seed,
)

from .program import TOKEN_PROGRAM_ID

MINT_SIZE = 82
TOKEN_ACCOUNT_SIZE = 165


def create_mint(payer: Pubkey, mint: Pubkey, authority: Pubkey, decimals: int, rent_lamports: int) -> list[Instruction]:
    create = create_account(CreateAccountParams(
        from_pubkey=payer, to_pubkey=mint, lamports=rent_lamports, space=MINT_SIZE, owner=TOKEN_PROGRAM_ID,
    ))
    init = Instruction(
        TOKEN_PROGRAM_ID,
        bytes([20, decimals]) + bytes(authority) + b"\x00",  # InitializeMint2, no freeze authority
        [AccountMeta(mint, is_signer=False, is_writable=True)],
    )
    return [create, init]


def _seed(owner: Pubkey, mint: Pubkey) -> str:
    return hashlib.sha256(bytes(owner) + bytes(mint)).hexdigest()[:32]


def token_account(base: Pubkey, owner: Pubkey, mint: Pubkey) -> Pubkey:
    return Pubkey.create_with_seed(base, _seed(owner, mint), TOKEN_PROGRAM_ID)


def create_token_account(base: Pubkey, owner: Pubkey, mint: Pubkey, rent_lamports: int) -> list[Instruction]:
    """Creates the token account of `owner`, paid by the server (`base`)."""
    address = token_account(base, owner, mint)
    create = create_account_with_seed(CreateAccountWithSeedParams(
        from_pubkey=base, to_pubkey=address, base=base, seed=_seed(owner, mint),
        lamports=rent_lamports, space=TOKEN_ACCOUNT_SIZE, owner=TOKEN_PROGRAM_ID,
    ))
    init = Instruction(TOKEN_PROGRAM_ID, bytes([18]) + bytes(owner), [  # InitializeAccount3
        AccountMeta(address, False, True), AccountMeta(mint, False, False),
    ])
    return [create, init]


def mint_to(mint: Pubkey, dest: Pubkey, authority: Pubkey, amount: int) -> Instruction:
    return Instruction(TOKEN_PROGRAM_ID, bytes([7]) + struct.pack("<Q", amount), [
        AccountMeta(mint, False, True), AccountMeta(dest, False, True), AccountMeta(authority, True, False),
    ])
