// The one place screens get data from. It talks to the Tuti server when
// EXPO_PUBLIC_API_URL is set, otherwise it uses the test data built into the app.
import { httpSource } from "./httpSource";
import { previewSource } from "./preview/previewSource";
import type { Product, ProductDetail } from "./types";

export type DataSource = {
  kind: "server" | "preview";
  categories(): Promise<string[]>;
  discover(category: string | null): Promise<Product[]>;
  product(id: string): Promise<ProductDetail>;
  imageUrl(path: string): string | number;
};

const serverUrl = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export const api: DataSource = serverUrl ? httpSource(serverUrl) : previewSource;
