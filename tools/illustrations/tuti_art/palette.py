"""Loads colors from packages/ui/tokens.json so drawings never hard-code a color."""
import json
from pathlib import Path

TOKENS = Path(__file__).resolve().parents[3] / "packages" / "ui" / "tokens.json"


def load() -> dict:
    data = json.loads(TOKENS.read_text(encoding="utf-8"))
    colors = {k: v for k, v in data["color"].items() if not k.startswith("$")}
    colors.update({k: v for k, v in data["illustration"].items() if not k.startswith("$")})
    return colors


C = load()


def allowed() -> set:
    """Every color a drawing may use, in upper case, plus white."""
    return {v.upper() for v in C.values()} | {"#FFFFFF"}
