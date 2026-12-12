"""Builds every Tuti illustration.  Run:  python tools/illustrations/generate.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from tuti_art.scenes import SCENES  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "packages" / "ui" / "illustrations"


def main():
    for name, build in SCENES.items():
        target = OUT / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(build(), encoding="utf-8")
        print(f"wrote {target.relative_to(OUT.parents[2])}")


if __name__ == "__main__":
    main()
