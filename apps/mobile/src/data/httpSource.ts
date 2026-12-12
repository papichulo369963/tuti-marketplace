// Reads data from the Tuti server (FastAPI in services/api).
import { needsDefect, parsePrice } from "../sell/listing";
import type { DataSource } from "./api";
import type { Order, Product, ProductDetail } from "./types";

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

async function getJson<T>(base: string, path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError("offline");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(typeof body.detail === "string" ? body.detail : "generic", res.status);
  return body as T;
}

async function ordersFor(base: string, role: "Compras" | "Ventas"): Promise<Order[]> {
  const lists = await Promise.all(
    ["Activos", "En reclamo", "Finalizados"].map((status) =>
      getJson<{ orders: Order[] }>(base, `/api/orders?role=${role}&status=${encodeURIComponent(status)}`),
    ),
  );
  return lists.flatMap((l) => l.orders);
}

export function httpSource(base: string): DataSource {
  return {
    kind: "server",
    async categories() {
      const res = await getJson<{ categories: { name: string }[] }>(base, "/api/products");
      return res.categories.map((c) => c.name);
    },
    async zones() {
      const res = await getJson<{ zones: string[] }>(base, "/api/products");
      return res.zones;
    },
    async sendCode(phone) {
      await getJson(base, "/api/auth/send-otp", { method: "POST", body: JSON.stringify({ phone }) });
    },
    async verifyCode(phone, code) {
      await getJson(base, "/api/auth/verify-otp", { method: "POST", body: JSON.stringify({ phone, code }) });
    },
    async discover(category) {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const res = await getJson<{ items: Product[] }>(base, `/api/products/discover${query}`);
      return res.items;
    },
    product(id) {
      return getJson<ProductDetail>(base, `/api/products/${encodeURIComponent(id)}`);
    },
    imageUrl(path) {
      return `${base}${path}`;
    },
    async search(query) {
      const params = new URLSearchParams({ q: query.q, sort: query.sort });
      if (query.category) params.set("category", query.category);
      const res = await getJson<{ products: Product[] }>(base, `/api/products?${params.toString()}`);
      return res.products;
    },
    async saved() {
      const res = await getJson<{ products: Product[] }>(base, "/api/products/saved/list");
      return res.products;
    },
    async toggleSave(productId) {
      const res = await getJson<{ saved: boolean }>(base, `/api/products/${encodeURIComponent(productId)}/toggle-save`, {
        method: "POST",
      });
      return res.saved;
    },
    async myHandle() {
      const res = await getJson<{ user: { handle: string } }>(base, "/api/auth/me");
      return res.user.handle;
    },
    async myOrders() {
      return ordersFor(base, "Compras");
    },
    async myListings() {
      const res = await getJson<{ products: Product[] }>(base, "/api/products/mine/list");
      return res.products;
    },
    async mySales() {
      return ordersFor(base, "Ventas");
    },
    async publishProduct(d) {
      const res = await getJson<{ product: Product }>(base, "/api/products", {
        method: "POST",
        body: JSON.stringify({
          title: d.title.trim(),
          category: d.category,
          condition: d.condition,
          price_bob: parsePrice(d.price),
          zone: d.zone,
          delivery_en_mano: true,
          delivery_envio: false,
          description: d.description.trim(),
          defects: needsDefect(d.condition) ? [{ note: d.defect.trim() }] : [],
        }),
      });
      return res.product;
    },
    async order(id) {
      const res = await getJson<{ order: Order }>(base, `/api/orders/${encodeURIComponent(id)}`);
      return res.order;
    },
    async createOrder(productId, delivery) {
      const res = await getJson<{ order: Order }>(base, "/api/orders", {
        method: "POST",
        body: JSON.stringify({ product_id: productId, delivery_type: delivery }),
      });
      return res.order;
    },
    async simulateBankPayment(orderId) {
      const res = await getJson<{ order: Order }>(base, `/api/orders/${encodeURIComponent(orderId)}/simulate-qr-webhook`, {
        method: "POST",
      });
      return res.order;
    },
    async confirmReceipt(orderId) {
      const res = await getJson<{ order: Order }>(base, `/api/orders/${encodeURIComponent(orderId)}/confirm-receipt`, {
        method: "POST",
      });
      return res.order;
    },
    async enterDeliveryCode(orderId, code) {
      try {
        const res = await getJson<{ order: Order }>(base, `/api/orders/${encodeURIComponent(orderId)}/verify-delivery-code`, {
          method: "POST",
          body: JSON.stringify({ code }),
        });
        return res.order;
      } catch (e) {
        if (e instanceof ApiError && e.status === 400) throw new ApiError("wrongCode", 400);
        if (e instanceof ApiError && e.status === 423) throw new ApiError("codeLocked", 423);
        throw e;
      }
    },
  };
}
