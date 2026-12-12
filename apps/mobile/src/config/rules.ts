// Product rules in one place. Provisional values from the marketplace research
// (docs/producto/investigacion-marketplaces.md, rows in docs/producto/revision-pendiente.md).
// The server keeps the same values in services/api/app/domain/rules.py.
export const rules = {
  // Code the buyer gives the seller after checking the product; the seller types it to release the money.
  deliveryCodeDigits: 4,
  // Wrong tries before the code locks and the buyer must open a claim.
  deliveryCodeMaxTries: 3,
  // Minutes a payment QR stays valid.
  qrValidMinutes: 15,
  // Days the seller has to hand over the product; after that the buyer can cancel with a full refund.
  sellerHandoverDays: 5,
  // Hours the seller has to answer a claim; no answer means the buyer gets the money back.
  claimSellerAnswerHours: 72,
  // Hours to appeal a team decision (once, decided by a different team member).
  appealHours: 72,
  // Listing price range in Bs (same as the server's seed settings).
  priceMinBob: 20,
  priceMaxBob: 500,
  // Real photos taken in the app: the first one is the cover.
  photosMin: 3,
  photosMax: 8,
  // "Envío del vendedor" exists but is hidden at launch: only in-person handover.
  sellerShippingEnabled: false,
} as const;
