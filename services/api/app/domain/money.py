"""Reglas monetarias y formateo de bolivianos (Bs) para TUTI.

Fuente: TUTI · UI/UX Fix Spec v1 (Sección 2: Money rules).
- Comisión del comprador: 0,5% sobre el precio acordado del producto.
- Comisión del vendedor: 0,5% sobre el precio acordado del producto.
- El envío no paga comisión.
- Redondeo: ROUND_HALF_UP a 2 decimales (centavos).
"""

from decimal import Decimal, ROUND_HALF_UP
from typing import TypedDict

FEE_RATE = Decimal("0.005")
TWO_PLACES = Decimal("0.01")


class OrderAmounts(TypedDict):
    price_bob: float
    shipping_bob: float
    buyer_fee_bob: float
    seller_fee_bob: float
    buyer_pays_bob: float
    seller_gets_bob: float
    tuti_earns_bob: float


def round_half_up(value: Decimal) -> Decimal:
    """Redondea hacia arriba en empates (.5) a dos decimales (centavos)."""
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def calculate_order_amounts(price_bob: float | Decimal, shipping_bob: float | Decimal = 0) -> OrderAmounts:
    """Calcula los montos exactos de una orden TUTI en bolivianos (Bs).

    Fórmula (TUTI Fix Spec v1, Sección 2.1):
        fee_side    = round_half_up(price * 0.005, 2)
        buyer_pays  = price + fee_side + shipping
        seller_gets = price - fee_side + shipping
        tuti_earns  = 2 * fee_side
    """
    price = Decimal(str(price_bob))
    shipping = Decimal(str(shipping_bob))
    fee_side = round_half_up(price * FEE_RATE)
    buyer_pays = round_half_up(price + fee_side + shipping)
    seller_gets = round_half_up(price - fee_side + shipping)
    tuti_earns = round_half_up(fee_side * Decimal("2"))

    return {
        "price_bob": float(round_half_up(price)),
        "shipping_bob": float(round_half_up(shipping)),
        "buyer_fee_bob": float(fee_side),
        "seller_fee_bob": float(fee_side),
        "buyer_pays_bob": float(buyer_pays),
        "seller_gets_bob": float(seller_gets),
        "tuti_earns_bob": float(tuti_earns),
    }


def format_bs_card(amount_bob: float | Decimal) -> str:
    """Formatea montos enteros para listas y tarjetas: 'Bs 280', 'Bs 1.250'."""
    val = int(round(float(amount_bob)))
    s = f"{val:,}".replace(",", ".")
    return f"Bs {s}"


def format_bs_exact(amount_bob: float | Decimal) -> str:
    """Formatea montos exactos con 2 decimales y coma: 'Bs 281,40', 'Bs 1.250,00'."""
    d = round_half_up(Decimal(str(amount_bob)))
    whole, frac = f"{d:.2f}".split(".")
    whole_num = int(whole)
    whole_fmt = f"{whole_num:,}".replace(",", ".")
    return f"Bs {whole_fmt},{frac}"
