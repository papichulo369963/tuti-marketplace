"""Keys the server keeps for each person (custodial wallets). People never see them.

TEST NETWORK ONLY. Two ways to keep them:
- from the server secret: every key is computed from TUTI_SECRET, so nothing has to be stored
  and the keys survive a restart (hosted site);
- in a local JSON file, never committed (developer's computer, CI).
Real money would need a proper key vault; see chain/escrow/README.md.
"""

import hashlib
import json
import os
import threading
from pathlib import Path

from solders.keypair import Keypair


class SecretKeys:
    def __init__(self, secret: str):
        self._secret = secret

    def get(self, name: str) -> Keypair:
        return Keypair.from_seed(hashlib.sha256(f"{self._secret}|{name}".encode()).digest())


class KeyStore:
    def __init__(self, path: str | Path):
        self.path = Path(path)
        self._lock = threading.Lock()
        self._keys: dict[str, str] = {}
        if self.path.exists():
            self._keys = json.loads(self.path.read_text())

    def get(self, name: str) -> Keypair:
        """Returns the key for a person or a role, creating it the first time."""
        with self._lock:
            if name not in self._keys:
                self._keys[name] = str(Keypair())
                self._save()
            return Keypair.from_base58_string(self._keys[name])

    def _save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self._keys, indent=2))
        os.chmod(self.path, 0o600)
