"""The Tuti guide: a woman with straight dark-brown hair and a white tee with tricolor cuffs.
All poses are built from these parts, drawn in one frame: viewBox "10 66 220 214"."""
from ..palette import C
from ..svg import path, rect, ellipse, circle, group

VIEW_BOX = "10 66 220 214"
SIZE = (220, 214)


def hair_back():
    return path("M84 120 C80 80 160 80 156 120 L166 214 C150 222 90 222 74 214 Z", C["hair"])


def hair_front():
    return "".join([
        path("M84 128 C82 88 104 80 120 82 C136 80 158 88 156 128 C150 108 136 96 121 94 C106 96 92 108 84 128 Z", C["hair"]),
        path("M84 120 C82 156 80 186 78 212 L90 212 C88 176 88 146 90 122 Z", C["hair"]),
        path("M156 120 C158 156 160 186 162 212 L150 212 C152 176 152 146 150 122 Z", C["hair"]),
    ])


def head():
    return "".join([
        ellipse(86, 134, 6, 9, C["skin-shade"]),
        ellipse(154, 134, 6, 9, C["skin-shade"]),
        ellipse(120, 128, 34, 40, C["skin"]),
    ])


def face(expression="smile", eyes_class="eyes"):
    eyes = group(ellipse(107, 132, 3.6, 4.4, C["on-surface"]), ellipse(133, 132, 3.6, 4.4, C["on-surface"]), class_=eyes_class)
    brows = path("M99 120 Q107 116 114 120 M126 120 Q133 116 141 120", stroke=C["hair"], stroke_width=2.6, stroke_linecap="round")
    nose = path("M120 134 Q117 144 121 146", stroke=C["skin-line"], stroke_width=2.2, stroke_linecap="round")
    cheeks = circle(99, 144, 6, C["cheek"], opacity=0.45) + circle(141, 144, 6, C["cheek"], opacity=0.45)
    mouths = {
        "smile": path("M108 152 Q120 163 132 152 Z", "#FFFFFF", stroke=C["mouth-line"], stroke_width=2.2, stroke_linejoin="round"),
        "calm": path("M111 153 Q120 159 129 153", stroke=C["mouth-line"], stroke_width=2.4, stroke_linecap="round"),
    }
    return eyes + brows + nose + cheeks + mouths[expression]


def _cuff(points):
    """Three thin bands red, yellow, green across a sleeve end. points: 4 corners per band."""
    colors = [C["primary"], C["secondary-container"], C["tertiary"]]
    return "".join(path("M" + " L".join(f"{x} {y}" for x, y in band) + " Z", col) for band, col in zip(points, colors))


def torso(right_sleeve=True):
    """Neck and tee. Without right_sleeve the right shoulder is left for a moving arm."""
    right = "L192 256 L184 226 C178 208 162 199 142 197 Z" if right_sleeve else "C170 222 164 204 142 197 Z"
    tee = "M98 197 C78 199 62 208 56 226 L48 250 L72 256 L74 246 V280 H166 V246 " + right
    if not right_sleeve:
        tee = "M98 197 C78 199 62 208 56 226 L48 250 L72 256 L74 246 V280 H166 V236 " + right
    return "".join([
        path("M109 160 H131 V196 H109 Z", C["skin-shade"]),
        path(tee, C["tee"]),
        path("M74 246 V280 H86 V250 Z", C["tee-shade"]),
        path("M104 197 C108 207 132 207 136 197", stroke=C["tee-shade"], stroke_width=4, stroke_linecap="round"),
    ])


def left_cuff():
    return _cuff([[(51.8, 238), (75.4, 244), (74.2, 248), (50.6, 242)],
                  [(50.6, 242), (74.2, 248), (73, 252), (49.4, 246)],
                  [(49.4, 246), (73, 252), (72, 256), (48, 250)]])


def right_cuff():
    return _cuff([[(188.2, 238), (164.6, 244), (165.8, 248), (189.4, 242)],
                  [(189.4, 242), (165.8, 248), (167, 252), (190.6, 246)],
                  [(190.6, 246), (167, 252), (168, 256), (192, 250)]])


def arm_rest_left():
    return path("M60 246 C56 260 54 270 54 280", stroke=C["skin"], stroke_width=16, stroke_linecap="round")


def arm_rest_right():
    return path("M180 246 C184 260 186 270 186 280", stroke=C["skin"], stroke_width=16, stroke_linecap="round")


def open_hand(x, y):
    """Open palm, fingers up. (x, y) = bottom-left of the palm."""
    return group(
        rect(x, y - 28, 26, 28, C["skin"], rx=12),
        rect(x + 1, y - 42, 6, 20, C["skin"], rx=3),
        rect(x + 8, y - 46, 6, 22, C["skin"], rx=3),
        rect(x + 15, y - 45, 6, 22, C["skin"], rx=3),
        rect(x + 22, y - 40, 6, 18, C["skin"], rx=3),
        rect(x - 10, y - 22, 16, 7, C["skin"], rx=3.5, transform=f"rotate(-35 {x - 2} {y - 19})"),
    )


SHOULDER_RIGHT = (160, 214)  # pivot for the raised arm: inside the sleeve, at the joint


def arm_wave_right(cls="arm"):
    """Raised right arm WITH its sleeve, as one piece, so the sleeve moves with the arm.
    Use with torso(right_sleeve=False). Rotate around SHOULDER_RIGHT."""
    sleeve = path("M140 200 C160 196 180 204 190 218 L174 238 C164 228 152 224 140 226 Z", C["tee"])
    cuff = _cuff([[(190, 218), (194, 221), (178, 241), (174, 238)],
                  [(194, 221), (198, 224), (182, 244), (178, 241)],
                  [(198, 224), (202, 227), (186, 247), (182, 244)]])
    return group(
        path("M180 226 C190 204 196 182 198 158", stroke=C["skin"], stroke_width=16, stroke_linecap="round"),
        open_hand(186, 156), sleeve, cuff, class_=cls)


def forearms_holding(box_y=232):
    """Both forearms come forward to hold something at chest height."""
    return "".join([
        path(f"M62 248 C70 {box_y + 26} 84 {box_y + 30} 96 {box_y + 20}", stroke=C["skin"], stroke_width=16, stroke_linecap="round"),
        path(f"M178 248 C170 {box_y + 26} 156 {box_y + 30} 144 {box_y + 20}", stroke=C["skin"], stroke_width=16, stroke_linecap="round"),
    ])


def hands_on_sides(box_y=232):
    return "".join([
        rect(86, box_y + 4, 16, 24, C["skin"], rx=8),
        rect(138, box_y + 4, 16, 24, C["skin"], rx=8),
    ])
