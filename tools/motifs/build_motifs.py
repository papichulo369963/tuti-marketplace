"""Writes every motif in motifs.py to packages/ui/motifs/<name>.svg. Run: python tools/motifs/build_motifs.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from motifs import ALL  # noqa: E402
from weave import to_svg  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "packages" / "ui" / "motifs"


def build() -> list:
    OUT.mkdir(parents=True, exist_ok=True)
    written = []
    for name, (grid, title, _repeats) in ALL.items():
        path = OUT / f"{name}.svg"
        path.write_text(to_svg(grid, title), encoding="utf-8")
        written.append(path)
    return written


if __name__ == "__main__":
    for p in build():
        print(p.relative_to(OUT.parents[2]))
