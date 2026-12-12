// Delivery code helpers shared by the test data and the screens.
import { rules } from "./rules.ts";

export function newDeliveryCode(random: () => number = Math.random): string {
  const max = 10 ** rules.deliveryCodeDigits;
  return String(Math.floor(random() * max)).padStart(rules.deliveryCodeDigits, "0");
}

export function cleanDeliveryCode(input: string): string {
  return input.replace(/\D/g, "").slice(0, rules.deliveryCodeDigits);
}

export function formatDeliveryCode(code: string): string {
  return code.split("").join(" ");
}
