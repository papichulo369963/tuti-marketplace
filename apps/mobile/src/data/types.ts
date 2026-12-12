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
