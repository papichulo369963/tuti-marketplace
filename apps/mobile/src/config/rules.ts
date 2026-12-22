// Limits the app checks before sending something, so the person sees the problem at once.
// The server has the last word: services/api/app/domain/rules.py keeps the same values,
// and sends the time limits in /api/meta.
export const rules = {
  // Code the buyer gives the seller after checking the product; the seller types it to get paid.
  deliveryCodeDigits: 4,
  pinDigits: 6,
  // Listing price range in Bs.
  priceMinBob: 20,
  priceMaxBob: 500,
  // Real photos: the first one is the cover.
  photosMin: 3,
  photosMax: 8,
  claimPhotosMax: 6,
} as const;
