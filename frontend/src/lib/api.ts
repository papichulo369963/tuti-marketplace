// Empty string means "same site": the hosted build serves the screens and the server
// under one address, and Next forwards /api/* to the server (see next.config.ts).
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function apiFetch<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Algo salió mal. Inténtalo de nuevo.");
  }
  return data as T;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  condition: string;
  price_bob: number;
  previous_price_bob?: number;
  seller_handle: string;
  zone: string;
  distance_km: number;
  delivery_en_mano: boolean;
  delivery_envio: boolean;
  shipping_bob: number;
  accepts_offers: boolean;
  status: string;
  views: number;
  saves: number;
  published_ago: string;
  description: string;
  specs: Record<string, string>;
  defects: Array<{ note: string; image: string }>;
  images: string[];
  saved?: boolean;
  buyer_total_en_mano_bob?: number;
  buyer_fee_bob?: number;
  seller_gets_en_mano_bob?: number;
  seller?: {
    handle: string;
    name: string;
    short_name: string;
    verified: boolean;
    seller_tier: string;
    rating: number;
    sales_count: number;
    response_time: string;
    member_since: string;
    zone: string;
  };
}

export interface Order {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  buyer_handle: string;
  seller_handle: string;
  listed_price_bob: number;
  agreed_price_bob: number;
  from_offer: boolean;
  delivery_type: "en_mano" | "envio";
  delivery_label: string;
  shipping_bob: number;
  buyer_fee_bob: number;
  seller_fee_bob: number;
  buyer_paid_bob: number;
  seller_gets_bob: number;
  tuti_earns_bob: number;
  state: string;
  wallet_state?: string | null;
  delivery_code?: string | null;
  dispatch_photo?: string;
  dispatch_note?: string;
  transfer_id?: string;
  transferred_at?: string;
  claim_id?: string;
  created_at: string;
  deadline_label: string;
  buyer_rated: boolean;
  seller_rated: boolean;
  qr_payload?: string;
  timeline: Array<{ step: string; at: string; done: boolean }>;
}
