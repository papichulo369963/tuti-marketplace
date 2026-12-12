"""The Tuti llama logo (from frontend/src/components/TutiLogo.tsx), redrawn from tokens."""
from ..palette import C
from ..svg import path, rect, circle

VIEW_BOX = "0 0 44 44"


def llama_head():
    red, ink, wool = C["primary"], C["on-surface"], C["llama-wool"]
    return "".join([
        path("M11 4 L16 14 L9 15 Z", wool, stroke=red, stroke_width=2, stroke_linejoin="round"),
        path("M33 4 L28 14 L35 15 Z", wool, stroke=red, stroke_width=2, stroke_linejoin="round"),
        rect(8, 11, 28, 25, "#FFFFFF", rx=8, stroke=red, stroke_width=2.2),
        path("M14 11 Q18 6 22 10 Q26 6 30 11", C["secondary-container"], stroke=red, stroke_width=1.8, stroke_linecap="round"),
        rect(11, 18, 9.5, 7, C["surface"], rx=2.5, stroke=ink, stroke_width=2),
        rect(23.5, 18, 9.5, 7, C["surface"], rx=2.5, stroke=ink, stroke_width=2),
        path("M20.5 21 H23.5", stroke=ink, stroke_width=2),
        circle(15.7, 21.5, 1.4, ink),
        circle(28.3, 21.5, 1.4, ink),
        path("M19 29 Q22 31.5 25 29", stroke=red, stroke_width=2, stroke_linecap="round"),
        rect(13, 34, 6, 2.5, C["primary-container"], rx=1),
        rect(19, 34, 6, 2.5, C["secondary-container"], rx=1),
        rect(25, 34, 6, 2.5, C["tertiary"], rx=1),
    ])
