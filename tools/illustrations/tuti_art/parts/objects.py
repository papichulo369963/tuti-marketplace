"""Objects that appear with the guide or alone: package, padlock, shield, phone with QR."""
from ..palette import C
from ..svg import path, rect, circle, group


def package(x, y, w=64, h=46, bow=True):
    """Front-facing cardboard box with tape and an optional green bow. (x, y) = top-left."""
    parts = [
        rect(x, y, w, h, C["cardboard"], rx=4),
        rect(x, y, w, 10, C["cardboard-shade"], rx=4),
        rect(x + w / 2 - 6, y, 12, h, C["tape"]),
    ]
    if bow:
        cx = x + w / 2
        parts.append(path(f"M{cx} {y} C{cx - 14} {y - 14} {cx - 18} {y - 2} {cx} {y} C{cx + 18} {y - 2} {cx + 14} {y - 14} {cx} {y} Z", C["tertiary"]))
    return "".join(parts)


def iso_box(x, y, s=1.0):
    """3/4 view box (for 'Pago protegido'). (x, y) = top corner, s = scale."""
    def p(px, py):
        return f"{x + px * s} {y + py * s}"
    return "".join([
        path(f"M{p(0,28)} L{p(62,0)} L{p(124,28)} L{p(124,94)} L{p(62,122)} L{p(0,94)} Z", C["cardboard"]),
        path(f"M{p(62,56)} L{p(124,28)} L{p(124,94)} L{p(62,122)} Z", C["cardboard-shade"]),
        path(f"M{p(31,14)} L{p(93,42)} L{p(93,49)} L{p(31,21)} Z", C["tape"]),
    ])


def padlock(x, y, shackle_class="shackle"):
    """Red padlock. (x, y) = top-left of the body; shackle animates with 'lock-close'."""
    return "".join([
        path(f"M{x + 10} {y + 2} V{y - 9} a14 14 0 0 1 28 0 V{y + 2}", stroke=C["on-surface"], stroke_width=5, stroke_linecap="round", class_=shackle_class),
        rect(x, y, 48, 38, C["primary"], rx=8),
        circle(x + 24, y + 16, 5, "#FFFFFF"),
        rect(x + 21.5, y + 18, 5, 10, "#FFFFFF", rx=2.5),
    ])


def shield_check(cx, cy, cls="badge"):
    """Green shield with a white check, centred on (cx, cy)."""
    return group(
        path(f"M{cx} {cy - 24} L{cx + 20} {cy - 16} V{cy} C{cx + 20} {cy + 12} {cx + 11} {cy + 21} {cx} {cy + 24} C{cx - 11} {cy + 21} {cx - 20} {cy + 12} {cx - 20} {cy} V{cy - 16} Z", C["tertiary"]),
        path(f"M{cx - 9} {cy - 1} L{cx - 2} {cy + 6} L{cx + 10} {cy - 8}", stroke="#FFFFFF", stroke_width=4, stroke_linecap="round", stroke_linejoin="round"),
        class_=cls)


def ground_shadow(cx, cy, rx):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{rx / 10}" fill="{C["shadow"]}"/>'
