"""Builds the landing page into apps/landing/dist/.

It copies the page files, the illustrations it uses, and writes tokens.css
from packages/ui/tokens.json so the page never hard-codes a color or size.
Drawings come from packages/ui/art/ (Julio's Stitch art), the logo from packages/ui/logo/, motifs from packages/ui/motifs/,
and the background pattern from packages/ui/illustrations/.
Usage: python tools/landing/build.py
"""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "apps" / "landing" / "src"
DIST = ROOT / "apps" / "landing" / "dist"
ILLUSTRATIONS = ROOT / "packages" / "ui" / "illustrations"
ART = ROOT / "packages" / "ui" / "art"
LOGO = ROOT / "packages" / "ui" / "logo"
MOTIFS = ROOT / "packages" / "ui" / "motifs"
TOKENS = ROOT / "packages" / "ui" / "tokens.json"

# Julio's Stitch drawings the page shows (packages/ui/art/), plus art.css (their entrance).
ART_USED = [
    "guide-waving.webp",
    "guide-package.webp",
    "llama-camera.webp",
    "condor-claim.webp",
    "armadillo-store.webp",
    "art.css",
]

# The Stitch logo files (packages/ui/logo/): the red shield mark and the small flag.
LOGO_USED = [
    "mark.svg",
    "flag.svg",
]

# Woven Bolivian motifs (packages/ui/motifs/): small accents, one per section at most.
MOTIFS_USED = [
    "mayu-kinku.svg",
    "franja-aguayo.svg",
]

# Generated SVGs the page still uses (packages/ui/illustrations/).
USED = [
    "patterns/fondo-escalonado.svg",
]


def tokens_css(tokens: dict) -> str:
    """Turns tokens.json into CSS variables: --color-*, --space-*, --radius-*, --font-*, --snap."""
    lines = [":root {"]
    for name, value in tokens["color"].items():
        if not name.startswith("$"):
            lines.append(f"  --color-{name}: {value};")
    for name, value in tokens["space"].items():
        lines.append(f"  --space-{name}: {value}px;")
    for name, value in tokens["radius"].items():
        lines.append(f"  --radius-{name}: {value}px;")
    for name, value in tokens["font"].items():
        lines.append(f"  --font-{name}: \"{value}\", system-ui, sans-serif;")
    motion = tokens["motion"]
    lines.append(f"  --snap: {motion['snap']['easing']};")
    lines.append(f"  --surface-enter: {motion['surface-enter']['durationMs']}ms;")
    lines.append(f"  --state-change: {motion['state-change']['durationMs']}ms;")
    lines.append("}")
    return "\n".join(lines) + "\n"


def build() -> Path:
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SRC, DIST)
    for rel in USED:
        target = DIST / "assets" / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ILLUSTRATIONS / rel, target)
    for name in LOGO_USED:
        target = DIST / "assets" / "logo" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(LOGO / name, target)
    for name in MOTIFS_USED:
        target = DIST / "assets" / "motifs" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(MOTIFS / name, target)
    for name in ART_USED:
        target = DIST / "assets" / "art" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ART / name, target)
    tokens = json.loads(TOKENS.read_text(encoding="utf-8"))
    (DIST / "tokens.css").write_text(tokens_css(tokens), encoding="utf-8")
    return DIST


if __name__ == "__main__":
    print(f"built {build()}")
