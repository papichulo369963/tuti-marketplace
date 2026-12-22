// Bolivian mobile numbers: 8 digits starting with 6 or 7. Shown as "+591 7000 0001".
export function cleanPhone(input: string): string {
  return input.replace(/\D/g, "").slice(-8);
}

export function isValidPhone(input: string): boolean {
  return /^[67]\d{7}$/.test(cleanPhone(input));
}

export function formatPhone(input: string): string {
  const d = cleanPhone(input);
  return d.length === 8 ? `+591 ${d.slice(0, 4)} ${d.slice(4)}` : `+591 ${d}`;
}

export function isValidPin(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}
