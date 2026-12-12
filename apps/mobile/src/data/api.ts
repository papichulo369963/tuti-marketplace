// The one place screens get data from. It talks to the Tuti server when
// EXPO_PUBLIC_API_URL is set, otherwise it uses the test data built into the app.
import { httpSource } from "./httpSource";
import { previewSource } from "./preview/previewSource";
import type { ListingDraft } from "../sell/listing";
import type { SearchQuery } from "./search";
import type { DeliveryType, Order, Product, ProductDetail } from "./types";

export type DataSource = {
  kind: "server" | "preview";
  categories(): Promise<string[]>;
  zones(): Promise<string[]>;
  // Sign in with a phone number and a 6-digit code (test mode: no SMS is sent).
  sendCode(phone: string): Promise<void>;
  verifyCode(phone: string, code: string): Promise<void>;
  discover(category: string | null): Promise<Product[]>;
  product(id: string): Promise<ProductDetail>;
  // Catalog: text search, category and order (sold items never show).
  search(query: SearchQuery): Promise<Product[]>;
  // Saved products (the heart on a product).
  saved(): Promise<Product[]>;
  toggleSave(productId: string): Promise<boolean>;
  imageUrl(path: string): string | number;
  // Handle of the account using the app (to tell your own listings apart).
  myHandle(): Promise<string>;
  myOrders(): Promise<Order[]>;
  // Selling: the same account's listings (sold ones too) and the orders where it is the seller.
  myListings(): Promise<Product[]>;
  mySales(): Promise<Order[]>;
  // Publishes a listing (checked first with sell/listing.ts). Photos are kept on the
  // device in test data mode; the server does not store photos yet.
  publishProduct(draft: ListingDraft): Promise<Product>;
  order(id: string): Promise<Order>;
  createOrder(productId: string, delivery: DeliveryType): Promise<Order>;
  // Test only: acts as the bank telling Tuti the QR was paid.
  simulateBankPayment(orderId: string): Promise<Order>;
  // Buyer has the product in hand and it matches: money goes to the seller.
  confirmReceipt(orderId: string): Promise<Order>;
  // Seller types the buyer's delivery code: money goes to the seller at once.
  // Fails with "wrongCode" or "codeLocked" (after rules.deliveryCodeMaxTries wrong tries).
  enterDeliveryCode(orderId: string, code: string): Promise<Order>;
};

const serverUrl = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export const api: DataSource = serverUrl ? httpSource(serverUrl) : previewSource;
