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
