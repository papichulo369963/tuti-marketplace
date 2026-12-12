"""Every illustration in the app, described as parts + style + motion.
Add a scene here, run generate.py, and the SVG lands in packages/ui/illustrations/."""
from .palette import C
from .svg import document, rect, path, group, circle
from . import style, motion
from .parts import guide, objects, llama


def guia_saludo():
    body = "".join([
        style.backdrop(120, 180, 92),
        guide.hair_back(), guide.arm_rest_left(), guide.torso(), guide.left_cuff(),
        guide.head(), guide.face("smile"), guide.hair_front(), guide.arm_wave_right("arm"),
        style.accent_spark(44, 112), style.accent_dot(206, 92),
    ])
    css = motion.css([("arm", "wave", "170px 210px"), ("eyes", "blink", "120px 132px")])
    return document(guide.VIEW_BOX, *guide.SIZE, "Guía de TUTI saludando",
                    "La guía de TUTI sonríe y saluda con la mano.", body, css)


def guia_paquete():
    body = "".join([
        style.backdrop(120, 180, 92, "surface-container-low"),
        guide.hair_back(), guide.torso(), guide.left_cuff(), guide.right_cuff(),
        guide.head(), guide.face("smile"), guide.hair_front(),
        group(guide.forearms_holding(), objects.package(88, 226, 64, 46), guide.hands_on_sides(), class_="lift"),
        style.accent_spark(196, 120, tone="tertiary-container"),
    ])
    css = motion.css([("lift", "float", "120px 250px"), ("eyes", "blink", "120px 132px")])
    return document(guide.VIEW_BOX, *guide.SIZE, "Guía de TUTI con tu paquete",
                    "La guía de TUTI sostiene un paquete con lazo verde: tu pedido está listo.", body, css)


def pago_protegido():
    body = "".join([
        style.backdrop(120, 104, 88, "surface-container-low"),
        style.ground(110, 182, 80),
        objects.iso_box(48, 56, 1.0),
        objects.padlock(126, 116),
        objects.shield_check(190, 58),
        style.accent_dot(36, 60, tone="secondary-container"),
    ])
    css = motion.css([("shackle", "lock-close", "150px 110px"), ("badge", "pop-in", "190px 58px")])
    return document("0 0 240 200", 240, 200, "Pago protegido",
                    "El candado se cierra sobre el paquete y aparece un escudo verde: tu dinero queda guardado hasta que recibes el producto.",
                    body, css)


def pago_con_qr():
    # Phone with a simple QR-like grid (decorative, not a real code).
    cells = [(0, 0), (1, 0), (2, 0), (0, 1), (2, 1), (0, 2), (1, 2), (2, 2),
             (4, 0), (5, 1), (4, 2), (3, 3), (5, 3), (0, 4), (2, 4), (4, 4), (1, 5), (3, 5), (5, 5)]
    qr = "".join(rect(96 + cx * 8, 78 + cy * 8, 7, 7, C["on-surface"], rx=1.5) for cx, cy in cells)
    body = "".join([
        style.backdrop(120, 104, 88),
        style.ground(120, 186, 60),
        group(
            rect(78, 40, 84, 140, C["inverse-surface"], rx=16),
            rect(84, 52, 72, 112, "#FFFFFF", rx=8),
            rect(90, 70, 60, 60, C["surface-container"], rx=6),
            qr,
            rect(96, 140, 48, 12, C["primary"], rx=6),
            class_="phone"),
        style.accent_spark(184, 64), style.accent_dot(58, 132, tone="tertiary-container"),
    ])
    css = motion.css([("phone", "float", "120px 110px")])
    return document("0 0 240 200", 240, 200, "Paga con QR",
                    "Un celular muestra un código QR para pagar desde tu banco.", body, css)


def busqueda_vacia():
    body = "".join([
        style.backdrop(120, 104, 84),
        style.ground(120, 182, 54),
        group(
            circle(110, 92, 34, C["surface-container-lowest"]),
            path("M110 58 a34 34 0 1 1 -0.1 0 Z M110 68 a24 24 0 1 0 0.1 0 Z", C["primary"]),
            path("M134 118 L160 146", stroke=C["primary"], stroke_width=12, stroke_linecap="round"),
            path("M98 82 Q104 74 114 74", stroke=C["surface-container-high"], stroke_width=4, stroke_linecap="round"),
            class_="lens"),
        style.accent_spark(172, 62), style.accent_dot(62, 134, tone="secondary-container"),
    ])
    css = motion.css([("lens", "float", "120px 100px")])
    return document("0 0 240 200", 240, 200, "No encontramos productos",
                    "Una lupa sobre un fondo vacío: prueba con otra búsqueda.", body, css)


def logo_llama():
    return document(llama.VIEW_BOX, 44, 44, "Logo TUTI", "La llama de TUTI con lentes.", llama.llama_head())


SCENES = {
    "guide/guia-saludo.svg": guia_saludo,
    "guide/guia-paquete.svg": guia_paquete,
    "pago-protegido.svg": pago_protegido,
    "pago-con-qr.svg": pago_con_qr,
    "busqueda-vacia.svg": busqueda_vacia,
    "logo/llama.svg": logo_llama,
}
