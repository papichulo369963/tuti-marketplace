// Bolivianos formatting, same rules as the server (services/api/app/domain/money.py).
// Cards and lists: "Bs 280", "Bs 1.250", "Bs 150,50". Breakdowns and QR: "Bs 281,40".

function groupThousands(whole: number): string {
  return whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatBsExact(amount: number): string {
  const cents = Math.round(amount * 100);
  const whole = Math.floor(cents / 100);
  const frac = String(cents % 100).padStart(2, "0");
  return `Bs ${groupThousands(whole)},${frac}`;
}

/** Cents only when there are some. */
export function formatBsCard(amount: number): string {
  return formatBsExact(amount).replace(/,00$/, "");
}
