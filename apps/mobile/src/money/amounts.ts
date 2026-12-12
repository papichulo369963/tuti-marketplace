// Same money rule as the server (services/api/app/domain/money.py): fee is 0.5% per
// side, rounded half up to the cent; shipping has no fee. The server always decides the
// real amounts; the app uses this to preview a total and in test data mode.
// Works in whole cents so rounding is exact.

export type OrderAmounts = {
  price_bob: number;
  shipping_bob: number;
  buyer_fee_bob: number;
  seller_fee_bob: number;
  buyer_pays_bob: number;
  seller_gets_bob: number;
};

const toCents = (bob: number) => Math.round(bob * 100);
const toBob = (cents: number) => cents / 100;

export function calculateOrderAmounts(priceBob: number, shippingBob = 0): OrderAmounts {
  const price = toCents(priceBob);
  const shipping = toCents(shippingBob);
  const feeSide = Math.floor((price * 5 + 500) / 1000);
  return {
    price_bob: toBob(price),
    shipping_bob: toBob(shipping),
    buyer_fee_bob: toBob(feeSide),
    seller_fee_bob: toBob(feeSide),
    buyer_pays_bob: toBob(price + feeSide + shipping),
    seller_gets_bob: toBob(price - feeSide + shipping),
  };
}
