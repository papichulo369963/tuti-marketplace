"""Reglas de dinero: comisión de 0,5 % por lado, redondeo y formato."""

import pytest

from app.domain.money import calculate_order_amounts, format_bs_card, format_bs_exact


@pytest.mark.parametrize(
    "price,shipping,fee,buyer_pays,seller_gets,tuti_earns",
    [
        (45, 0, 0.23, 45.23, 44.77, 0.46),
        (85, 0, 0.43, 85.43, 84.57, 0.86),
        (160, 10, 0.80, 170.80, 169.20, 1.60),
        (220, 0, 1.10, 221.10, 218.90, 2.20),
        (280, 0, 1.40, 281.40, 278.60, 2.80),
        (320, 15, 1.60, 336.60, 333.40, 3.20),
        (450, 0, 2.25, 452.25, 447.75, 4.50),
    ],
)
def test_money_reference_table(price, shipping, fee, buyer_pays, seller_gets, tuti_earns):
    res = calculate_order_amounts(price, shipping)
    assert res["buyer_fee_bob"] == fee
    assert res["seller_fee_bob"] == fee
    assert res["buyer_pays_bob"] == buyer_pays
    assert res["seller_gets_bob"] == seller_gets
    assert res["tuti_earns_bob"] == tuti_earns


def test_bs_formatting():
    assert format_bs_card(280) == "Bs 280"
    assert format_bs_card(1250) == "Bs 1.250"
    assert format_bs_card(150.5) == "Bs 150,50"
    assert format_bs_exact(281.4) == "Bs 281,40"
    assert format_bs_exact(1250) == "Bs 1.250,00"
