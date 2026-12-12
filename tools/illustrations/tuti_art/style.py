"""The Tuti illustration style, as code. Every scene, however different, goes through
the same frame: a soft backdrop shape, the subject, a ground shadow and small accents.
That shared frame plus the shared palette is what keeps different drawings consistent."""
from .palette import C
from .svg import path, circle

# Style rules (checked by tests/test_style.py):
# - colors only from tokens.json (color + illustration)
# - no black outlines on people or objects; volume = one darker shade of the same color
# - one ground shadow, one backdrop, at most 3 accents per scene


def backdrop(cx, cy, r, tone="surface-container"):
    """Soft rounded blob behind the subject (not a perfect circle, so it feels hand made)."""
    k = r * 0.55
    d = (f"M{cx} {cy - r} C{cx + k} {cy - r} {cx + r} {cy - k * 0.8} {cx + r} {cy} "
         f"C{cx + r} {cy + k * 1.1} {cx + k * 0.9} {cy + r} {cx} {cy + r} "
         f"C{cx - k * 1.1} {cy + r} {cx - r} {cy + k} {cx - r} {cy} "
         f"C{cx - r} {cy - k} {cx - k * 0.8} {cy - r} {cx} {cy - r} Z")
    return path(d, C[tone])


def accent_spark(x, y, size=6, tone="secondary-container"):
    """Four-point spark, used as a small accent."""
    s, t = size, size * 0.28
    return path(f"M{x} {y - s} Q{x + t} {y - t} {x + s} {y} Q{x + t} {y + t} {x} {y + s} Q{x - t} {y + t} {x - s} {y} Q{x - t} {y - t} {x} {y - s} Z", C[tone])


def accent_dot(x, y, r=3, tone="primary-container"):
    return circle(x, y, r, C[tone])


def ground(cx, cy, rx):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{round(rx / 10, 1)}" fill="{C["shadow"]}"/>'


CHAKANA = "M9 0H15V3H18V6H21V9H24V15H21V18H18V21H15V24H9V21H6V18H3V15H0V9H3V6H6V3H9Z"


def chakana_tile(size=96, tone="primary", opacity=0.09):
    """Background tile: thin chakana (Andean stepped cross) outlines, widely spaced. Not in use."""
    h = size / 2
    crosses = [(h - 12, h - 12), (-12, -12), (size - 12, -12), (-12, size - 12), (size - 12, size - 12)]
    shapes = "".join(path(CHAKANA, transform=f"translate({x} {y})") for x, y in crosses)
    return (f'<g fill="none" stroke="{C[tone]}" stroke-opacity="{opacity}" stroke-width="1.2">'
            f'{shapes}<circle cx="{h}" cy="{h}" r="3"/></g>')


def stepped_tile(tone="on-surface-variant", opacity=0.08):
    """Page background tile: a thin Andean stepped line, like stairs going up and down.
    Chosen by Julio as Tuti's page background on 2026-12-12 (replaces the diamond pattern)."""
    return (f'<path d="M0 30H8V22H16V14H24V22H32V30H40V22H48V14H56V22H64" fill="none" '
            f'stroke="{C[tone]}" stroke-opacity="{opacity}" stroke-width="1.2"/>')
