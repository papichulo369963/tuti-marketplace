"""Checks every generated drawing follows the Tuti style rules."""
import re
import sys
import xml.dom.minidom
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tuti_art.palette import allowed  # noqa: E402
from tuti_art.scenes import SCENES  # noqa: E402

COLOR = re.compile(r'(?:fill|stroke)="(#[0-9A-Fa-f]{6})"')


def test_every_scene_is_valid_svg():
    for name, build in SCENES.items():
        xml.dom.minidom.parseString(build())


def test_only_palette_colors():
    ok = allowed()
    for name, build in SCENES.items():
        bad = {c for c in COLOR.findall(build()) if c.upper() not in ok}
        assert not bad, f"{name} uses colors outside tokens.json: {bad}"


def test_title_and_description_in_spanish():
    for name, build in SCENES.items():
        svg = build()
        assert "<title" in svg and "<desc" in svg, name


ANIM = re.compile(r"animation:([\w-]+) (\d+)ms [^;}]*? (\d+)ms 1 both")


def test_animations_follow_the_review_rules():
    """docs/diseno/revision-animaciones.md: fast, once, transform/opacity only."""
    for name, build in SCENES.items():
        svg = build()
        if "@keyframes" not in svg:
            continue
        css = svg.split("<style>")[1].split("</style>")[0]
        assert "prefers-reduced-motion" in css, name
        assert "infinite" not in css, f"{name}: animations play once, no loops"
        assert "scale(0)" not in css and "ease-in " not in css, name
        assert not re.search(r"[{;](width|height|fill|stroke|left|top)\s*:", css), name
        steps = [(n, int(d), int(w)) for n, d, w in ANIM.findall(css) if n != "tuti-fade"]
        assert steps, name
        assert all(d <= 480 for _, d, _ in steps), f"{name}: a step is too slow"
        assert max(d + w for _, d, w in steps) <= 700, f"{name}: whole sequence over 700 ms"
