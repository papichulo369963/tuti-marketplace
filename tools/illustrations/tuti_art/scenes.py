"""Every illustration in the app, described as parts + style + motion.
Add a scene here, run generate.py, and the SVG lands in packages/ui/illustrations/.
Each scene plays one fast sequence when it appears (see motion.py), then holds."""
from .palette import C
from .svg import document, rect, path, group, circle
from . import style, motion
from .parts import guide, objects, llama

SX, SY = guide.SHOULDER_RIGHT


def guia_saludo():
    uses = [("fig", "snap-in", "120px 280px", 0), ("arm", "wave", f"{SX}px {SY}px", 180),
            ("sp1", "burst", "44px 112px", 240), ("sp2", "burst", "206px 92px", 300)]
    body = "".join([
        style.backdrop(120, 180, 92),
        group(guide.hair_back(), guide.arm_rest_left(), guide.torso(right_sleeve=False), guide.left_cuff(),
              guide.head(), guide.face("smile"), guide.hair_front(), guide.arm_wave_right("arm"), class_="fig"),
        group(style.accent_spark(44, 112), class_="sp1"), group(style.accent_dot(206, 92), class_="sp2"),
    ])
    return document(guide.VIEW_BOX, *guide.SIZE, "Guía de Tuti saludando",
                    "La guía de Tuti sonríe y saluda con la mano.", body, motion.css(uses))


def guia_paquete():
    uses = [("fig", "snap-in", "120px 280px", 0), ("box", "hop", "120px 250px", 160),
            ("sp1", "burst", "196px 120px", 380)]
    body = "".join([
        style.backdrop(120, 180, 92, "surface-container-low"),
        group(guide.hair_back(), guide.torso(), guide.left_cuff(), guide.right_cuff(),
              guide.head(), guide.face("smile"), guide.hair_front(), guide.forearms_holding(),
              group(objects.package(88, 226, 64, 46), class_="box"), guide.hands_on_sides(), class_="fig"),
        group(style.accent_spark(196, 120, tone="tertiary-container"), class_="sp1"),
    ])
    return document(guide.VIEW_BOX, *guide.SIZE, "Guía de Tuti con tu paquete",
                    "La guía de Tuti sostiene un paquete con lazo verde: tu pedido está listo.", body, motion.css(uses))


def pago_protegido():
    uses = [("gnd", "fade-in", "110px 182px", 0), ("box", "snap-in", "110px 180px", 0), ("lock", "snap-in", "150px 154px", 120),
            ("shackle", "lock-snap", "150px 110px", 260), ("badge", "stamp", "190px 58px", 380),
            ("sp1", "burst", "36px 60px", 480)]
    body = "".join([
        style.backdrop(120, 104, 88, "surface-container-low"),
        group(style.ground(110, 182, 80), class_="gnd"),
        group(objects.iso_box(48, 56, 1.0), class_="box"),
        group(objects.padlock(126, 116), class_="lock"),
        objects.shield_check(190, 58),
        group(style.accent_dot(36, 60, tone="secondary-container"), class_="sp1"),
    ])
    return document("0 0 240 200", 240, 200, "Pago protegido",
                    "El candado se cierra sobre el paquete y aparece un escudo verde: tu dinero queda guardado hasta que recibes el producto.",
                    body, motion.css(uses))


def pago_con_qr():
    # Phone with a simple QR-like grid (decorative, not a real code).
    cells = [(0, 0), (1, 0), (2, 0), (0, 1), (2, 1), (0, 2), (1, 2), (2, 2),
             (4, 0), (5, 1), (4, 2), (3, 3), (5, 3), (0, 4), (2, 4), (4, 4), (1, 5), (3, 5), (5, 5)]
    qr = "".join(rect(96 + cx * 8, 78 + cy * 8, 7, 7, C["on-surface"], rx=1.5) for cx, cy in cells)
    uses = [("gnd", "fade-in", "120px 186px", 0), ("phone", "snap-in", "120px 180px", 0), ("code", "stamp", "120px 100px", 180),
            ("sp1", "burst", "184px 64px", 340), ("sp2", "burst", "58px 132px", 400)]
    body = "".join([
        style.backdrop(120, 104, 88),
        group(style.ground(120, 186, 60), class_="gnd"),
        group(
            rect(78, 40, 84, 140, C["inverse-surface"], rx=16),
            rect(84, 52, 72, 112, "#FFFFFF", rx=8),
            group(rect(90, 70, 60, 60, C["surface-container"], rx=6), qr, class_="code"),
            rect(96, 140, 48, 12, C["primary"], rx=6),
            class_="phone"),
        group(style.accent_spark(184, 64), class_="sp1"),
        group(style.accent_dot(58, 132, tone="tertiary-container"), class_="sp2"),
    ])
    return document("0 0 240 200", 240, 200, "Paga con QR",
                    "Un celular muestra un código QR para pagar desde tu banco.", body, motion.css(uses))


def pago_liberado():
    # The held money reaches the seller: two banknotes land, then the green check stamps on.
    uses = [("gnd", "fade-in", "120px 184px", 0), ("back", "snap-in", "126px 150px", 0),
            ("front", "hop", "114px 168px", 140), ("badge", "stamp", "188px 70px", 340),
            ("sp1", "burst", "48px 76px", 460)]
    body = "".join([
        style.backdrop(120, 104, 88, "surface-container-low"),
        group(style.ground(118, 184, 70), class_="gnd"),
        group(objects.banknote(78, 92, tone="tertiary-container", trim="surface-container-low"), class_="back"),
        group(objects.banknote(62, 112), class_="front"),
        objects.shield_check(188, 70),
        group(style.accent_spark(48, 76), class_="sp1"),
    ])
    return document("0 0 240 200", 240, 200, "Pago liberado",
                    "Dos billetes verdes llegan al vendedor y aparece un escudo verde: el pago se liberó.",
                    body, motion.css(uses))


def busqueda_vacia():
    uses = [("gnd", "fade-in", "120px 182px", 0), ("lens", "snap-in", "120px 160px", 0), ("sp1", "burst", "172px 62px", 220),
            ("sp2", "burst", "62px 134px", 280)]
    body = "".join([
        style.backdrop(120, 104, 84),
        group(style.ground(120, 182, 54), class_="gnd"),
        group(
            circle(110, 92, 34, C["surface-container-lowest"]),
            path("M110 58 a34 34 0 1 1 -0.1 0 Z M110 68 a24 24 0 1 0 0.1 0 Z", C["primary"]),
            path("M134 118 L160 146", stroke=C["primary"], stroke_width=12, stroke_linecap="round"),
            class_="lens"),
        group(style.accent_spark(172, 62), class_="sp1"),
        group(style.accent_dot(62, 134, tone="secondary-container"), class_="sp2"),
    ])
    return document("0 0 240 200", 240, 200, "No encontramos productos",
                    "Una lupa sobre un fondo vacío: prueba con otra búsqueda.", body, motion.css(uses))


def logo_llama():
    return document(llama.VIEW_BOX, 44, 44, "Logo Tuti", "La llama de Tuti con lentes.", llama.llama_head())


def fondo_escalonado():
    return document("0 0 64 48", 64, 48, "Fondo escalonado andino",
                    "Patrón de fondo: una línea fina escalonada, como gradas que suben y bajan.", style.stepped_tile())


SCENES = {
    "guide/guia-saludo.svg": guia_saludo,
    "guide/guia-paquete.svg": guia_paquete,
    "pago-protegido.svg": pago_protegido,
    "pago-con-qr.svg": pago_con_qr,
    "pago-liberado.svg": pago_liberado,
    "busqueda-vacia.svg": busqueda_vacia,
    "logo/llama.svg": logo_llama,
    "patterns/fondo-escalonado.svg": fondo_escalonado,
}
