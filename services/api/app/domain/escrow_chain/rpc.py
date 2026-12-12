"""Minimal Solana JSON-RPC client (only the calls Tuti needs)."""

import base64
import time

import httpx
from solders.hash import Hash
from solders.pubkey import Pubkey
from solders.transaction import Transaction


class RpcError(RuntimeError):
    pass


class Rpc:
    def __init__(self, url: str, timeout: float = 30.0):
        self.url = url
        self._http = httpx.Client(timeout=timeout)
        self._id = 0

    def call(self, method: str, params: list | None = None):
        self._id += 1
        body = {"jsonrpc": "2.0", "id": self._id, "method": method, "params": params or []}
        res = self._http.post(self.url, json=body).json()
        if "error" in res:
            raise RpcError(f"{method}: {res['error']}")
        return res["result"]

    def latest_blockhash(self) -> Hash:
        value = self.call("getLatestBlockhash", [{"commitment": "confirmed"}])["value"]
        return Hash.from_string(value["blockhash"])

    def send(self, tx: Transaction) -> str:
        raw = base64.b64encode(bytes(tx)).decode()
        sig = self.call("sendTransaction", [raw, {"encoding": "base64", "preflightCommitment": "confirmed"}])
        self.confirm(sig)
        return sig

    def confirm(self, signature: str, timeout: float = 60.0) -> None:
        deadline = time.time() + timeout
        while time.time() < deadline:
            status = self.call("getSignatureStatuses", [[signature]])["value"][0]
            if status:
                if status.get("err"):
                    raise RpcError(f"transaction failed: {status['err']}")
                if status.get("confirmationStatus") in ("confirmed", "finalized"):
                    return
            time.sleep(0.4)
        raise RpcError(f"transaction not confirmed in {timeout:.0f}s: {signature}")

    def account_data(self, address: Pubkey) -> bytes | None:
        value = self.call("getAccountInfo", [str(address), {"encoding": "base64", "commitment": "confirmed"}])["value"]
        if not value:
            return None
        return base64.b64decode(value["data"][0])

    def token_balance(self, address: Pubkey) -> int:
        try:
            value = self.call("getTokenAccountBalance", [str(address), {"commitment": "confirmed"}])["value"]
        except RpcError:
            return 0
        return int(value["amount"])

    def sol_balance(self, address: Pubkey) -> int:
        return self.call("getBalance", [str(address), {"commitment": "confirmed"}])["value"]

    def airdrop(self, address: Pubkey, lamports: int) -> None:
        sig = self.call("requestAirdrop", [str(address), lamports])
        self.confirm(sig)
