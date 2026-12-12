import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_motifs as build  # noqa: E402
from colors import palette  # noqa: E402
from motifs import ALL, CHASKA  # noqa: E402

CODES = set(palette()) | {"."}


def test_every_motif_uses_only_known_colors():
    for name, (grid, _title, _repeats) in ALL.items():
        used = {c for row in grid for c in row}
        assert used <= CODES, (name, used - CODES)


def test_svg_colors_come_from_tokens():
    allowed = {v.upper() for v in palette().values()}
    for path in build.build():
        fills = {f.upper() for f in re.findall(r'fill="(#[0-9A-Fa-f]{6})"', path.read_text())}
        assert fills and fills <= allowed, (path.name, fills - allowed)


def test_chaska_is_symmetric():
    assert CHASKA == [row[::-1] for row in CHASKA]
    assert CHASKA == CHASKA[::-1]


def test_committed_svgs_match_the_generator():
    """The files in packages/ui/motifs are never edited by hand."""
    from weave import to_svg
    for name, (grid, title, _repeats) in ALL.items():
        committed = (build.OUT / f"{name}.svg").read_text(encoding="utf-8")
        assert committed == to_svg(grid, title), name
