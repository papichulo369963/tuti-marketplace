// Bolivian mobile numbers: 8 digits. Shown as "+591 7000 0001".
export function cleanPhone(input: string): string {
  return input.replace(/\D/g, "").slice(-8);
}

export function isValidPhone(input: string): boolean {
  return cleanPhone(input).length === 8;
}

export function formatPhone(input: string): string {
  const d = cleanPhone(input);
  return d.length === 8 ? `+591 ${d.slice(0, 4)} ${d.slice(4)}` : `+591 ${d}`;
}

export function isValidCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}
