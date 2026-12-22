// Delivery code helpers.
import { rules } from "./rules.ts";

export function cleanDeliveryCode(input: string): string {
  return input.replace(/\D/g, "").slice(0, rules.deliveryCodeDigits);
}

export function formatDeliveryCode(code: string): string {
  return code.split("").join(" ");
}
