// Turns a server order state into what the buyer sees: a short label, a color
// tone and how many of the 4 journey steps are done.
import type { MessageKey } from "../i18n/es";
import type { OrderState } from "./types";

export type Tone = "neutral" | "held" | "done" | "alert";
type Status = { label: MessageKey; tone: Tone; stepsDone: number };

export const JOURNEY_STEPS: MessageKey[] = [
  "order.step.paid",
  "order.step.held",
  "order.step.inHand",
  "order.step.released",
];

// The same 4 steps, told to the seller.
export const SALE_STEPS: MessageKey[] = [
  "sale.step.paid",
  "sale.step.held",
  "sale.step.handover",
  "sale.step.paidOut",
];

export function orderStatus(state: OrderState): Status {
  switch (state) {
    case "Esperando pago":
      return { label: "order.state.waiting", tone: "neutral", stepsDone: 0 };
    case "Pagado (retenido)":
      return { label: "order.state.held", tone: "held", stepsDone: 2 };
    case "Despachado":
      return { label: "order.state.onTheWay", tone: "held", stepsDone: 2 };
    case "Entregado":
      return { label: "order.state.delivered", tone: "held", stepsDone: 3 };
    case "Liberado":
      return { label: "order.state.released", tone: "done", stepsDone: 4 };
    case "En reclamo":
      return { label: "order.state.claim", tone: "alert", stepsDone: 2 };
    default:
      return { label: "order.state.closed", tone: "neutral", stepsDone: 0 };
  }
}

export function canConfirmReceipt(state: OrderState): boolean {
  return state === "Pagado (retenido)" || state === "Despachado" || state === "Entregado";
}
