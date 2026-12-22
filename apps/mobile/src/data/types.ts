// Shapes of the data the app receives from the Tuti server (services/api).
// Only the fields the app shows are listed.

export type Person = {
  handle: string;
  name: string;
  short_name: string;
  city: string;
  zone: string;
  member_since: string;
  sales_count: number;
  purchases_count: number;
  // null until someone rates them.
  rating: number | null;
  rating_count: number;
};

export type Me = Person & { phone: string };

export type Rating = { stars: number; comment: string; by: string; at: string };

export type ProductStatus = "Activo" | "Reservado" | "Vendido" | "Pausado" | "Retirado";

export type Product = {
  id: string;
  title: string;
  category: string;
  condition: string;
  price_bob: number;
  zone: string;
  status: ProductStatus;
  accepts_offers: boolean;
  views: number;
  published_ago: string;
  description: string;
  specs: Record<string, string>;
  defects: { note: string; image?: string }[];
  images: string[];
  // The price, or the accepted offer if there is one; the buyer's fee; and both together.
  price_for_me_bob: number;
  buyer_fee_bob: number;
  buyer_total_bob: number;
  seller: Person;
  saved: boolean;
  mine: boolean;
  reserved_for_me: boolean;
};

export type OrderState =
  | "Esperando pago"
  | "Pagado (retenido)"
  | "Liberado"
  | "En reclamo"
  | "Decidido"
  | "En apelación"
  | "Devuelto"
  | "Reembolso parcial"
  | "Cancelado"
  | "Expirado";

export type Order = {
  id: string;
  role: "buyer" | "seller";
  counterpart: Person;
  product_id: string;
  product_title: string;
  product_image: string;
  zone: string;
  thread_id: string;
  claim_id?: string;
  agreed_price_bob: number;
  buyer_fee_bob: number;
  buyer_paid_bob: number;
  // What the seller receives: price minus the seller's fee.
  seller_gets_bob: number;
  state: OrderState;
  // Only the buyer receives it, and only while the money is held.
  delivery_code: string | null;
  // The code was typed wrong too many times.
  code_locked?: boolean;
  created_at: string;
  qr_payload: string;
  // Deadlines in seconds since 1970.
  qr_expires_ts: number;
  handover_deadline_ts?: number;
  appeal_deadline_ts?: number;
  can_cancel_late: boolean;
  rated: boolean;
  // Who ended up with the money.
  final?: { buyer_gets_bob: number; seller_gets_bob: number };
};

export type ClaimStatus = "Esperando al vendedor" | "En revisión" | "Decidido" | "En apelación" | "Cerrado";

export type Claim = {
  id: string;
  order_id: string;
  product_title: string;
  buyer_handle: string;
  seller_handle: string;
  amount_bob: number;
  reason: string;
  description: string;
  buyer_images: string[];
  seller_answer: string | null;
  seller_images: string[];
  status: ClaimStatus;
  created_at: string;
  answer_deadline_ts: number;
  decision?: string;
  decision_explanation?: string;
  appeal_deadline_ts?: number;
  appealed_by?: string;
  appeal_reason?: string;
  appeal_decision?: string;
  appeal_explanation?: string;
};

export type Thread = {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  role: "buyer" | "seller";
  counterpart: Person;
  paid: boolean;
  unread: boolean;
  last_preview: string;
};

export type OfferStatus = "Pendiente" | "Aceptada" | "Rechazada" | "Contraoferta";

export type Message = { id: string; sender: string; at: string } & (
  | { type: "text"; text: string }
  | { type: "offer"; amount_bob: number; status: OfferStatus }
);

export type Notice = { id: string; title: string; body: string; at: string; href: string; read: boolean };

export type SampleAccount = { name: string; phone: string; pin: string };

export type Meta = {
  categories: string[];
  zones: string[];
  rules: {
    handover_minutes: number;
    claim_answer_minutes: number;
    appeal_minutes: number;
  };
  // No bank is connected yet: the QR is paid with a test button.
  test_payments: boolean;
  sample_accounts: SampleAccount[];
};
