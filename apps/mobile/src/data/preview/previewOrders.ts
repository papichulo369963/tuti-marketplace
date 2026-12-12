// Orders in test data mode. Follows the same steps as the server
// (services/api/app/routers/orders.py): create -> bank pays -> buyer confirms.
// Kept in memory only.
import seed from "../../../../../data/seed/tuti_seed.json";
import type { DeliveryType, Order, Product } from "../types";
import { calculateOrderAmounts } from "../../money/amounts";
import { newDeliveryCode } from "../../config/deliveryCode";
import { rules } from "../../config/rules";

export const ME = "@alex.rivera"; // the server's test user: buys and sells with one account
const orders: Order[] = (seed.orders as unknown as Order[])
  .filter((o) => o.buyer_handle === ME || o.seller_handle === ME)
  .map((o) => ({ ...o }));

function nowLabel(): string {
  const d = new Date();
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
}

export function listOrders(): Order[] {
  return orders.filter((o) => o.buyer_handle === ME).map((o) => ({ ...o }));
}

export function listSales(): Order[] {
  return orders.filter((o) => o.seller_handle === ME).map((o) => ({ ...o }));
}

export function getOrder(id: string): Order {
  const o = orders.find((x) => x.id === id);
  if (!o) throw new Error("Pedido no encontrado");
  return { ...o };
}

let created = 0;

export function createOrder(product: Product, delivery: DeliveryType): Order {
  const shipping = delivery === "envio" ? product.shipping_bob : 0;
  const a = calculateOrderAmounts(product.price_bob, shipping);
  const order: Order = {
    id: `#TT-${1048 + seed.orders.length + created++}`, // same numbering as the server
    product_id: product.id,
    product_title: product.title,
    product_image: product.images[0],
    buyer_handle: ME,
    seller_handle: product.seller.handle,
    agreed_price_bob: a.price_bob,
    delivery_type: delivery,
    delivery_label: delivery === "en_mano" ? `Entrega en mano · ${product.zone}` : "Envío del vendedor",
    shipping_bob: a.shipping_bob,
    buyer_fee_bob: a.buyer_fee_bob,
    buyer_paid_bob: a.buyer_pays_bob,
    seller_gets_bob: a.seller_gets_bob,
    state: "Esperando pago",
    delivery_code: null,
    created_at: nowLabel(),
    deadline_label: `QR válido por ${rules.qrValidMinutes} minutos`,
  };
  orders.unshift(order);
  return { ...order };
}

function update(id: string, change: (o: Order) => void): Order {
  const o = orders.find((x) => x.id === id);
  if (!o) throw new Error("Pedido no encontrado");
  change(o);
  return { ...o };
}

export function payOrder(id: string): Order {
  return update(id, (o) => {
    if (o.state !== "Esperando pago") return;
    o.state = "Pagado (retenido)";
    if (o.delivery_type === "en_mano") {
      o.delivery_code = newDeliveryCode();
      o.deadline_label = `Coordinar entrega en mano (${rules.sellerHandoverDays} días)`;
    } else {
      o.deadline_label = "El vendedor tiene 48 h para despachar";
    }
  });
}

export function confirmOrder(id: string): Order {
  return update(id, (o) => {
    o.state = "Liberado";
    o.deadline_label = "Pago liberado al vendedor";
  });
}

const wrongTries = new Map<string, number>();

// Same check as the server's verify-delivery-code: wrong codes count, and the
// code locks after rules.deliveryCodeMaxTries tries.
export function checkDeliveryCode(id: string, code: string): void {
  const o = orders.find((x) => x.id === id);
  if (!o) throw new Error("Pedido no encontrado");
  if (o.code_locked) throw new Error("codeLocked");
  if (!o.delivery_code || code.replace(/\D/g, "") !== o.delivery_code) {
    const tries = (wrongTries.get(id) ?? 0) + 1;
    wrongTries.set(id, tries);
    if (tries >= rules.deliveryCodeMaxTries) {
      o.code_locked = true;
      throw new Error("codeLocked");
    }
    throw new Error("wrongCode");
  }
}
