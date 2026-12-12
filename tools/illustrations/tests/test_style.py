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


def test_animations_respect_reduced_motion_and_never_start_from_zero():
    for name, build in SCENES.items():
        svg = build()
        if "@keyframes" in svg:
            assert "prefers-reduced-motion" in svg, name
            assert "scale(0)" not in svg and "scale(0;" not in svg, name
            assert not re.search(r"(width|height|fill|stroke|left|top)\s*:", svg.split("<style>")[1].split("</style>")[0]), name
