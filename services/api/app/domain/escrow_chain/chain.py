"""Talks to the protected payment program: one method per step of an order.

The server signs every step: as itself (operator), or with the key it keeps for the
buyer, the seller or a team member. Amounts are in centavos (1 Bs = 100).
"""

from solders.instruction import Instruction
from solders.keypair import Keypair
from solders.message import Message
from solders.pubkey import Pubkey
from solders.system_program import TransferParams, transfer
from solders.transaction import Transaction

from . import program as p
from . import spl
from .keys import KeyStore, SecretKeys
from .rpc import Rpc

DAY = 86_400
CENTAVOS_DECIMALS = 2


def to_centavos(amount_bob: float) -> int:
    return int(round(amount_bob * 100))


class EscrowChain:
    def __init__(self, rpc: Rpc, keys: KeyStore | SecretKeys, arbiter_names: tuple[str, ...] = ("team:1", "team:2", "team:3")):
        self.rpc = rpc
        self.keys = keys
        self.arbiter_names = arbiter_names
        self.fee_bps = 50  # same as the program settings; setup() changes both

    # ---- roles --------------------------------------------------------
    @property
    def operator(self) -> Keypair:
        return self.keys.get("role:operator")

    @property
    def admin(self) -> Keypair:
        return self.keys.get("role:admin")

    @property
    def fee_owner(self) -> Pubkey:
        return self.keys.get("role:fee").pubkey()

    @property
    def mint(self) -> Pubkey:
        return self.keys.get("role:mint").pubkey()

    def person(self, handle: str) -> Keypair:
        return self.keys.get(f"user:{handle}")

    def arbiter(self, name: str) -> Keypair:
        return self.keys.get(name)

    def token_account(self, owner: Pubkey) -> Pubkey:
        return spl.token_account(self.operator.pubkey(), owner, self.mint)

    def ensure_token_accounts(self, owners: list[Pubkey]) -> list[Instruction]:
        """Instructions to create the token accounts that do not exist yet."""
        ixs: list[Instruction] = []
        rent = None
        for owner in owners:
            if self.rpc.account_data(self.token_account(owner)) is None:
                rent = rent or self.rpc.call("getMinimumBalanceForRentExemption", [spl.TOKEN_ACCOUNT_SIZE])
                ixs += spl.create_token_account(self.operator.pubkey(), owner, self.mint, rent)
        return ixs

    # ---- sending --------------------------------------------------------
    def send(self, ixs: list[Instruction], signers: list[Keypair]) -> str:
        """The server (operator) always pays the network cost."""
        payer = self.operator
        unique = {payer.pubkey(): payer}
        for s in signers:
            unique.setdefault(s.pubkey(), s)
        msg = Message.new_with_blockhash(ixs, payer.pubkey(), self.rpc.latest_blockhash())
        tx = Transaction.new_unsigned(msg)
        tx.sign(list(unique.values()), msg.recent_blockhash)
        return self.rpc.send(tx)

    # ---- one-time setup (test network) -------------------------------
    def setup(self, fee_bps: int = 50, handover_secs: int = 5 * DAY, appeal_secs: int = 3 * DAY,
              min_operator_lamports: int = 100_000_000) -> None:
        """Creates the test currency, Tuti's fee account and the program settings, once."""
        self.fee_bps = fee_bps
        op = self.operator
        if self.rpc.sol_balance(op.pubkey()) < min_operator_lamports:
            # Works on a local validator. The public test network needs someone to ask for free
            # test SOL at https://faucet.solana.com for this address.
            self.rpc.airdrop(op.pubkey(), 1_000_000_000)
        if self.rpc.sol_balance(self.admin.pubkey()) < 20_000_000:
            # The settings account is paid by the admin key: the server lends it a little.
            self.send([transfer(TransferParams(from_pubkey=op.pubkey(), to_pubkey=self.admin.pubkey(),
                                               lamports=50_000_000))], [])

        if self.rpc.account_data(self.mint) is None:
            rent = self.rpc.call("getMinimumBalanceForRentExemption", [spl.MINT_SIZE])
            self.send(spl.create_mint(op.pubkey(), self.mint, op.pubkey(), CENTAVOS_DECIMALS, rent),
                      [self.keys.get("role:mint")])
        ixs = self.ensure_token_accounts([self.fee_owner, op.pubkey()])
        if ixs:
            self.send(ixs, [])

        params = p.config_params(op.pubkey(), self.fee_owner, fee_bps, handover_secs, appeal_secs,
                                 [self.arbiter(n).pubkey() for n in self.arbiter_names])
        if self.rpc.account_data(p.config_pda()) is None:
            self.send([p.initialize_config(self.admin.pubkey(), self.mint, params)], [self.admin])
        else:
            self.send([p.update_config(self.admin.pubkey(), params)], [self.admin])

    # ---- order steps ----------------------------------------------------
    def open(self, order_id: str, buyer: str, seller: str, price: int, shipping: int = 0) -> str:
        """Money in. On the test network the bank QR payment is represented by minting
        test currency to the server's account; a licensed partner would do this for real."""
        op = self.operator
        b, s = self.person(buyer).pubkey(), self.person(seller).pubkey()
        source = self.token_account(op.pubkey())
        total = self.total_for(price, shipping)
        ixs = self.ensure_token_accounts([b, s]) + [
            spl.mint_to(self.mint, source, op.pubkey(), total),
            p.open_escrow(op.pubkey(), self.mint, source, p.order_key(order_id), b, s, price, shipping),
        ]
        return self.send(ixs, [])

    def total_for(self, price: int, shipping: int) -> int:
        fee = (price * self.fee_bps + 5_000) // 10_000
        return price + fee + shipping

    def _accounts(self, buyer: str, seller: str) -> p.SettleAccounts:
        return p.SettleAccounts(
            mint=self.mint,
            buyer_account=self.token_account(self.person(buyer).pubkey()),
            seller_account=self.token_account(self.person(seller).pubkey()),
            fee_account=self.token_account(self.fee_owner),
            operator=self.operator.pubkey(),
        )

    def release(self, order_id: str, buyer: str, seller: str) -> str:
        k = self.person(buyer)
        return self.send([p.settle("release", k.pubkey(), p.order_key(order_id), self._accounts(buyer, seller))], [k])

    def refund_by_seller(self, order_id: str, buyer: str, seller: str) -> str:
        k = self.person(seller)
        return self.send([p.settle("refund_by_seller", k.pubkey(), p.order_key(order_id), self._accounts(buyer, seller))], [k])

    def cancel_late(self, order_id: str, buyer: str, seller: str) -> str:
        k = self.person(buyer)
        return self.send([p.settle("cancel_late", k.pubkey(), p.order_key(order_id), self._accounts(buyer, seller))], [k])

    def open_dispute(self, order_id: str, buyer: str) -> str:
        k = self.person(buyer)
        return self.send([p.act("open_dispute", k.pubkey(), p.order_key(order_id))], [k])

    def decide(self, order_id: str, arbiter: str, outcome: p.Outcome) -> str:
        k = self.arbiter(arbiter)
        return self.send([p.act("decide", k.pubkey(), p.order_key(order_id), outcome.encode())], [k])

    def appeal(self, order_id: str, who: str) -> str:
        k = self.person(who)
        return self.send([p.act("appeal", k.pubkey(), p.order_key(order_id))], [k])

    def decide_appeal(self, order_id: str, buyer: str, seller: str, arbiter: str, outcome: p.Outcome) -> str:
        k = self.arbiter(arbiter)
        ix = p.settle("decide_appeal", k.pubkey(), p.order_key(order_id), self._accounts(buyer, seller), outcome.encode())
        return self.send([ix], [k])

    def execute_decision(self, order_id: str, buyer: str, seller: str) -> str:
        op = self.operator
        return self.send([p.settle("execute_decision", op.pubkey(), p.order_key(order_id), self._accounts(buyer, seller))], [])

    # ---- reading ----------------------------------------------------------
    def status(self, order_id: str) -> dict | None:
        data = self.rpc.account_data(p.escrow_pda(p.order_key(order_id)))
        return p.read_escrow_status(data) if data else None

    def balance_of(self, handle: str) -> int:
        return self.rpc.token_balance(self.token_account(self.person(handle).pubkey()))

    def fee_balance(self) -> int:
        return self.rpc.token_balance(self.token_account(self.fee_owner))
