// Turns a server order state into what a person sees: a short label, a color
// tone and how many of the 4 journey steps are done.
import type { MessageKey } from "../i18n/es";
import type { OrderState, ProductStatus } from "./types";

export type Tone = "neutral" | "held" | "done" | "alert";
// stepsDone is null when the order left the normal journey (claim, refund, cancelled).
type Status = { label: MessageKey; tone: Tone; stepsDone: number | null };

export const JOURNEY_STEPS: MessageKey[] = ["order.step.paid", "order.step.held", "order.step.inHand", "order.step.released"];

// The same 4 steps, told to the seller.
export const SALE_STEPS: MessageKey[] = ["sale.step.paid", "sale.step.held", "sale.step.handover", "sale.step.paidOut"];

const STATUS: Record<OrderState, Status> = {
  "Esperando pago": { label: "order.state.waiting", tone: "neutral", stepsDone: 0 },
  "Pagado (retenido)": { label: "order.state.held", tone: "held", stepsDone: 2 },
  Liberado: { label: "order.state.released", tone: "done", stepsDone: 4 },
  "En reclamo": { label: "order.state.claim", tone: "alert", stepsDone: null },
  Decidido: { label: "order.state.decided", tone: "alert", stepsDone: null },
  "En apelación": { label: "order.state.appeal", tone: "alert", stepsDone: null },
  Devuelto: { label: "order.state.refunded", tone: "neutral", stepsDone: null },
  "Reembolso parcial": { label: "order.state.split", tone: "neutral", stepsDone: null },
  Cancelado: { label: "order.state.cancelled", tone: "neutral", stepsDone: null },
  Expirado: { label: "order.state.expired", tone: "neutral", stepsDone: null },
};

export function orderStatus(state: OrderState): Status {
  return STATUS[state];
}

/** The money is inside the protected payment right now. */
export function isMoneyHeld(state: OrderState): boolean {
  return state === "Pagado (retenido)" || state === "En reclamo" || state === "Decidido" || state === "En apelación";
}

export const LISTING_STATUS: Record<ProductStatus, { label: MessageKey; tone: Tone }> = {
  Activo: { label: "listing.active", tone: "done" },
  Reservado: { label: "listing.reserved", tone: "held" },
  Pausado: { label: "listing.paused", tone: "neutral" },
  Retirado: { label: "listing.takenDown", tone: "alert" },
  Vendido: { label: "listing.sold", tone: "neutral" },
};
