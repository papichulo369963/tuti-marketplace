/** Formateo de moneda y cálculo de comisiones TUTI (0,5% por lado, ROUND_HALF_UP). */

export function roundHalfUp(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calcAmounts(priceBob: number, shippingBob = 0) {
  const feeSide = roundHalfUp(priceBob * 0.005);
  const buyerPays = roundHalfUp(priceBob + feeSide + shippingBob);
  const sellerGets = roundHalfUp(priceBob - feeSide + shippingBob);
  return {
    priceBob: roundHalfUp(priceBob),
    shippingBob: roundHalfUp(shippingBob),
    buyerFeeBob: feeSide,
    sellerFeeBob: feeSide,
    buyerPaysBob: buyerPays,
    sellerGetsBob: sellerGets,
  };
}

/** Tarjetas y listas: "Bs 280", "Bs 1.250" */
export function formatBsCard(amount: number): string {
  const whole = Math.round(amount);
  const formatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Bs ${formatted}`;
}

/** Desgloses, QR y billetera: "Bs 281,40", "Bs 1.250,00" */
export function formatBsExact(amount: number): string {
  const rounded = roundHalfUp(amount).toFixed(2);
  const [whole, dec] = rounded.split(".");
  const wholeFmt = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Bs ${wholeFmt},${dec}`;
}

export function formatDeliveryCode(code?: string | null): string {
  if (!code) return "482 910";
  const clean = code.replace(/\s+/g, "");
  if (clean.length === 6) return `${clean.slice(0, 3)} ${clean.slice(3)}`;
  return clean.split("").join(" ");
}
