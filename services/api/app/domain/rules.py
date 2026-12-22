"""Reglas del producto en un solo lugar (valores provisionales de la investigación,
docs/producto/investigacion-marketplaces.md). La app las recibe en /api/meta.

Each time limit can be shortened with an environment variable, so the team can test a whole
claim in one sitting instead of waiting days. The defaults are the real rules.
"""

import os


def _minutes(name: str, default: int) -> int:
    return max(1, int(os.environ.get(name) or default))


HOUR = 60
DAY = 24 * HOUR

# Code the buyer gives the seller after checking the product.
DELIVERY_CODE_DIGITS = 4
# Wrong tries before the code locks (the buyer can still confirm by hand or open a claim).
DELIVERY_CODE_MAX_TRIES = 3
# Minutes a payment QR stays valid.
QR_VALID_MINUTES = _minutes("TUTI_QR_MINUTES", 15)
# Time the seller has to hand over; after that the buyer can cancel with a full refund.
HANDOVER_MINUTES = _minutes("TUTI_HANDOVER_MINUTES", 5 * DAY)
# Time the seller has to answer a claim; no answer means a refund.
CLAIM_ANSWER_MINUTES = _minutes("TUTI_CLAIM_ANSWER_MINUTES", 72 * HOUR)
# Time to appeal a team decision (once, decided by a different team member).
APPEAL_MINUTES = _minutes("TUTI_APPEAL_MINUTES", 72 * HOUR)
# Time a product stays reserved for the buyer whose offer was accepted.
OFFER_RESERVED_MINUTES = 2 * HOUR
# Lowest offer, as a share of the listed price, and counteroffers per conversation.
OFFER_MIN_SHARE = 0.5
MAX_COUNTEROFFERS = 3
# Listing limits.
PRICE_MIN_BOB = 20
PRICE_MAX_BOB = 500
PHOTOS_MIN = 3
PHOTOS_MAX = 8
# Sign-in.
PIN_DIGITS = 6
PIN_MAX_TRIES = 5
PIN_LOCK_MINUTES = 15
SESSION_DAYS = 30
TEAM_SESSION_HOURS = 12


def public() -> dict:
    """What the app needs to explain the rules on screen."""
    return {
        "delivery_code_digits": DELIVERY_CODE_DIGITS,
        "qr_valid_minutes": QR_VALID_MINUTES,
        "handover_minutes": HANDOVER_MINUTES,
        "claim_answer_minutes": CLAIM_ANSWER_MINUTES,
        "appeal_minutes": APPEAL_MINUTES,
        "price_min_bob": PRICE_MIN_BOB,
        "price_max_bob": PRICE_MAX_BOB,
        "photos_min": PHOTOS_MIN,
        "photos_max": PHOTOS_MAX,
        "offer_min_share": OFFER_MIN_SHARE,
    }
