// Shapes of the data the app receives from the Tuti server (services/api).
// Only the fields the app shows are listed.

export type Seller = {
  handle: string;
  name: string;
  short_name: string;
  verified: boolean;
  seller_tier: string;
  rating: number;
  sales_count: number;
  response_time: string;
  zone: string;
};

export type Product = {
  id: string;
  title: string;
  category: string;
  condition: string;
  price_bob: number;
  previous_price_bob?: number;
  zone: string;
  distance_km: number;
  delivery_en_mano: boolean;
  delivery_envio: boolean;
  shipping_bob: number;
  status: "Activo" | "Reservado" | "Vendido";
  saves: number;
  published_ago: string;
  description: string;
  specs: Record<string, string>;
  defects: { note: string; image: string }[];
  images: string[];
  buyer_total_en_mano_bob: number;
  seller: Seller;
};

export type ProductDetail = { product: Product; similar_items: Product[] };

export type DeliveryType = "en_mano" | "envio";

// Order states as the server names them.
export type OrderState =
  | "Esperando pago"
  | "Pagado (retenido)"
  | "Despachado"
  | "Entregado"
  | "Liberado"
  | "En reclamo"
  | "Cancelado"
  | "Expirado"
  | "Devuelto"
  | "Reembolso parcial";

export type Order = {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  buyer_handle: string;
  seller_handle: string;
  agreed_price_bob: number;
  delivery_type: DeliveryType;
  delivery_label: string;
  shipping_bob: number;
  buyer_fee_bob: number;
  buyer_paid_bob: number;
  // What the seller receives: price minus the 0.5% seller fee.
  seller_gets_bob: number;
  state: OrderState;
  delivery_code: string | null;
  // Set when the delivery code was typed wrong too many times.
  code_locked?: boolean;
  created_at: string;
  deadline_label: string;
  qr_payload?: string;
};
