// Everything a person can ask the Tuti server, in one place. Screens use this and nothing else.
import type { ListingDraft } from "../sell/listing";
import { needsDefect, parsePrice } from "../sell/listing";
import { ApiError, request, serverUrl } from "./http";
import type { Claim, Me, Message, Meta, Notice, Order, Person, Product, Rating, Thread } from "./types";

let token: string | null = null;
let onSessionEnded: () => void = () => undefined;

/** The session provider keeps these two up to date. */
export function setSession(next: string | null): void {
  token = next;
}
export function whenSessionEnds(callback: () => void): void {
  onSessionEnded = callback;
}

async function call<T>(path: string, method: "GET" | "POST" | "PATCH" = "GET", body?: unknown): Promise<T> {
  const used = token;
  try {
    return await request<T>(path, { method, body, token: used });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && used && used === token) onSessionEnded();
    throw e;
  }
}
const send = <T>(path: string, body: unknown = {}) => call<T>(path, "POST", body);
const id = encodeURIComponent;

type Session = { token: string; user: Me };
export type Search = { q?: string; category?: string | null; sort?: "nuevos" | "precio_asc" | "precio_desc" };
export type ListingChanges = Partial<{ title: string; price_bob: number; description: string; status: "Activo" | "Pausado" | "Eliminado" }>;

let metaOnce: Promise<Meta> | null = null;

export const api = {
  /** Full address of a photo or drawing. */
  imageUrl: (path: string) => (path.startsWith("/") ? `${serverUrl}${path}` : path),

  /** Categories, zones and rules. Asked once each time the app opens. */
  meta(): Promise<Meta> {
    metaOnce ??= call<Meta>("/meta").catch((e) => {
      metaOnce = null;
      throw e;
    });
    return metaOnce;
  },

  // ---- Account
  login: (phone: string, pin: string) => send<Session>("/auth/login", { phone, pin }),
  register: (data: { phone: string; pin: string; name: string; zone: string }) => send<Session>("/auth/register", data),
  me: () => call<{ user: Me; unread_notifications: number; unread_chats: number }>("/auth/me"),
  updateMe: async (data: { name: string; zone: string }) => (await call<{ user: Me }>("/auth/me", "PATCH", data)).user,
  /** Closes the other sessions, so it answers with a new one for this device. */
  changePin: (pin: string, new_pin: string) => send<Session>("/auth/change-pin", { pin, new_pin }),
  person: (handle: string) => call<{ user: Person; listings: Product[]; ratings: Rating[] }>(`/auth/users/${id(handle)}`),
  notices: async () => (await call<{ notifications: Notice[] }>("/notifications")).notifications,
  readNotices: () => send("/notifications/read-all"),

  // ---- Listings
  async products({ q = "", category, sort = "nuevos" }: Search = {}): Promise<Product[]> {
    const query = new URLSearchParams({ q, category: category ?? "", sort });
    return (await call<{ products: Product[] }>(`/products?${query}`)).products;
  },
  product: (productId: string) => call<{ product: Product; similar_items: Product[] }>(`/products/${id(productId)}`),
  saved: async () => (await call<{ products: Product[] }>("/products/saved/list")).products,
  toggleSaved: async (productId: string) => (await send<{ saved: boolean }>(`/products/${id(productId)}/save`)).saved,
  report: (productId: string, reason: string) => send(`/products/${id(productId)}/report`, { reason }),
  myListings: async () => (await call<{ products: Product[] }>("/products/mine/list")).products,
  uploadPhoto: async (base64: string) => (await send<{ url: string }>("/images", { data: base64 })).url,
  publish: async (d: ListingDraft) =>
    (await send<{ product: Product }>("/products", {
      title: d.title.trim(),
      category: d.category,
      condition: d.condition,
      price_bob: parsePrice(d.price),
      zone: d.zone,
      description: d.description.trim(),
      defect: needsDefect(d.condition) ? d.defect.trim() : "",
      images: d.photos,
    })).product,
  editListing: async (productId: string, changes: ListingChanges) =>
    (await call<{ product: Product }>(`/products/${id(productId)}`, "PATCH", changes)).product,

  // ---- Chat and offers
  threads: async () => (await call<{ threads: Thread[] }>("/threads")).threads,
  startThread: async (product_id: string) => (await send<{ thread: Thread }>("/threads/start", { product_id })).thread,
  thread: (threadId: string) => call<{ thread: Thread; messages: Message[]; product: Product }>(`/threads/${id(threadId)}`),
  sendMessage: (threadId: string, text: string) => send(`/threads/${id(threadId)}/messages`, { text }),
  offer: (threadId: string, amount_bob: number) => send(`/threads/${id(threadId)}/offers`, { amount_bob }),
  answerOffer: (threadId: string, messageId: string, action: "accept" | "reject") =>
    send(`/threads/${id(threadId)}/offers/${id(messageId)}/respond`, { action }),

  // ---- Orders. The server moves the money; each call answers with the order as it is now.
  orders: async (role: "buyer" | "seller") => (await call<{ orders: Order[] }>(`/orders?role=${role}`)).orders,
  order: async (orderId: string) => (await call<{ order: Order }>(`/orders/${id(orderId)}`)).order,
  buy: async (product_id: string) => (await send<{ order: Order }>("/orders", { product_id })).order,
  /** Stands in for the bank telling Tuti the QR was paid. Test money only. */
  payTest: (orderId: string) => send(`/orders/${id(orderId)}/test-payment`),
  cancelOrder: (orderId: string) => send(`/orders/${id(orderId)}/cancel`),
  /** Seller types the buyer's code: the money goes to the seller. */
  enterCode: (orderId: string, code: string) => send(`/orders/${id(orderId)}/delivery-code`, { code }),
  /** Buyer pays the seller without the code (it got locked, or the claim was sorted out). */
  confirmByHand: (orderId: string) => send(`/orders/${id(orderId)}/confirm`),
  /** Seller gives all the money back. */
  refund: (orderId: string) => send(`/orders/${id(orderId)}/refund`),
  rate: (orderId: string, stars: number, comment: string) => send(`/orders/${id(orderId)}/rate`, { stars, comment }),

  // ---- Claims
  openClaim: async (data: { order_id: string; reason: string; description: string; images: string[] }) =>
    (await send<{ claim: Claim }>("/claims", data)).claim,
  claim: (claimId: string) => call<{ claim: Claim; order: Order }>(`/claims/${id(claimId)}`),
  answerClaim: (claimId: string, message: string, images: string[]) => send(`/claims/${id(claimId)}/answer`, { message, images }),
  appealClaim: (claimId: string, reason: string) => send(`/claims/${id(claimId)}/appeal`, { reason }),
};
