"""Keys the server keeps for each person (custodial wallets). People never see them.

TEST NETWORK ONLY: keys are kept in a local JSON file (data/runtime, never committed).
Real money would need a proper key vault; see chain/escrow/README.md.
"""

import json
import os
from pathlib import Path

from solders.keypair import Keypair


class KeyStore:
    def __init__(self, path: str | Path):
        self.path = Path(path)
        self._keys: dict[str, str] = {}
        if self.path.exists():
            self._keys = json.loads(self.path.read_text())

    def get(self, name: str) -> Keypair:
        """Returns the key for a person or a role, creating it the first time."""
        if name not in self._keys:
            self._keys[name] = str(Keypair())
            self._save()
        return Keypair.from_base58_string(self._keys[name])

    def has(self, name: str) -> bool:
        return name in self._keys

    def _save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self._keys, indent=2))
        os.chmod(self.path, 0o600)
