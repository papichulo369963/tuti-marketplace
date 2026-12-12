// Test data mode: the app works with no server, using the team's seed data
// (data/seed/tuti_seed.json). Used for the browser preview and for trying the
// app on a phone before the server is online. Changes live only in memory.
import seed from "../../../../../data/seed/tuti_seed.json";
import type { DataSource } from "../api";
import type { Product, Seller } from "../types";
import { calculateOrderAmounts } from "../../money/amounts";
import { previewImages } from "./images";
import { checkDeliveryCode, confirmOrder, createOrder, getOrder, listOrders, payOrder } from "./previewOrders";

type SeedProduct = Omit<Product, "seller" | "buyer_total_en_mano_bob"> & { seller_handle: string };
type SeedUser = Partial<Seller> & { handle: string };

// Same feed order the server uses (services/api/app/routers/products.py).
const FEED_ORDER = ["P1", "P7", "P9", "P12", "P6", "P8", "P10", "P11", "P14", "P15", "P17", "P18"];

const products = seed.products as unknown as SeedProduct[];
const users = seed.users as unknown as SeedUser[];

function sellerOf(p: SeedProduct): Seller {
  const u = users.find((x) => x.handle === p.seller_handle);
  return {
    handle: p.seller_handle,
    name: u?.name ?? p.seller_handle,
    short_name: u?.short_name ?? p.seller_handle,
    verified: u?.verified ?? true,
    seller_tier: u?.seller_tier ?? "Vendedor Nuevo",
    rating: u?.rating ?? 4.8,
    sales_count: u?.sales_count ?? 1,
    response_time: u?.response_time ?? "~1 h",
    zone: u?.zone ?? p.zone,
  };
}

function enrich(p: SeedProduct): Product {
  return {
    ...p,
    seller: sellerOf(p),
    buyer_total_en_mano_bob: calculateOrderAmounts(p.price_bob).buyer_pays_bob,
  };
}

function find(id: string): SeedProduct {
  const p = products.find((x) => x.id === id);
  if (!p) throw new Error("Producto no encontrado");
  return p;
}

export const previewSource: DataSource = {
  kind: "preview",
  async categories() {
    return seed.categories.map((c) => c.name);
  },
  async zones() {
    return seed.zones_scz;
  },
  async sendCode() {
    // Test mode: no SMS. Any 6-digit code works.
  },
  async verifyCode() {},
  async discover(category) {
    const visible = products.filter((p) => p.status === "Activo" || p.status === "Reservado");
    const first = FEED_ORDER.map((id) => visible.find((p) => p.id === id)).filter((p): p is SeedProduct => !!p);
    const rest = visible.filter((p) => !FEED_ORDER.includes(p.id));
    const ordered = [...first, ...rest];
    return (category ? ordered.filter((p) => p.category === category) : ordered).map(enrich);
  },
  async product(id) {
    const p = find(id);
    const similar = products
      .filter((x) => x.category === p.category && x.id !== p.id && x.status === "Activo")
      .slice(0, 4)
      .map(enrich);
    return { product: enrich(p), similar_items: similar };
  },
  imageUrl(path) {
    return previewImages[path] ?? path;
  },
  async myOrders() {
    return listOrders();
  },
  async order(id) {
    return getOrder(id);
  },
  async createOrder(productId, delivery) {
    const p = find(productId);
    if (p.status !== "Activo") throw new Error("Este producto ya no está disponible.");
    p.status = "Reservado";
    return createOrder(enrich(p), delivery);
  },
  async simulateBankPayment(orderId) {
    return payOrder(orderId);
  },
  async confirmReceipt(orderId) {
    const order = confirmOrder(orderId);
    const p = products.find((x) => x.id === order.product_id);
    if (p) p.status = "Vendido";
    return order;
  },
  async enterDeliveryCode(orderId, code) {
    checkDeliveryCode(orderId, code);
    return this.confirmReceipt(orderId);
  },
};
