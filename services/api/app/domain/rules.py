"""Reglas del producto en un solo lugar (valores provisionales de la investigación,
docs/producto/investigacion-marketplaces.md). La app usa los mismos valores en
apps/mobile/src/config/rules.ts."""

# Code the buyer gives the seller after checking the product.
DELIVERY_CODE_DIGITS = 4
# Wrong tries before the code locks (the buyer then needs the team).
DELIVERY_CODE_MAX_TRIES = 3
# Minutes a payment QR stays valid.
QR_VALID_MINUTES = 15
# Days the seller has to hand over; after that the buyer can cancel with a full refund.
SELLER_HANDOVER_DAYS = 5
# Hours the seller has to answer a claim; no answer means a refund.
CLAIM_SELLER_ANSWER_HOURS = 72
# Hours to appeal a team decision (once, decided by a different team member).
APPEAL_HOURS = 72
# Seller shipping is hidden in the app at launch (only in-person handover);
# the server still accepts it so it can come back without changes here.
