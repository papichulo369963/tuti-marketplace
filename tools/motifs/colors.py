"""Motif colors, read from packages/ui/tokens.json so no motif hard-codes a color.

Each motif is drawn with one-letter color codes:
  R red (primary-container)   r dark red (primary)
  Y yellow (secondary-container)
  G green (tertiary-container) g dark green (tertiary)
  K brown (on-surface-variant) W white (surface-container-lowest)
  . empty (the background shows through)
"""
import json
from pathlib import Path

TOKENS = Path(__file__).resolve().parents[2] / "packages" / "ui" / "tokens.json"

_TOKEN_FOR_CODE = {
    "R": "primary-container",
    "r": "primary",
    "Y": "secondary-container",
    "G": "tertiary-container",
    "g": "tertiary",
    "K": "on-surface-variant",
    "W": "surface-container-lowest",
}


def palette() -> dict:
    colors = json.loads(TOKENS.read_text(encoding="utf-8"))["color"]
    return {code: colors[name] for code, name in _TOKEN_FOR_CODE.items()}
