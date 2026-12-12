// Catalog search in test data mode: same filters and order as the server's
// GET /api/products (services/api/app/routers/products.py).
export type SortKey = "relevantes" | "precio_asc" | "precio_desc" | "cercanos";

export type SearchQuery = { q: string; category: string | null; sort: SortKey };

type Searchable = {
  title: string;
  category: string;
  zone: string;
  price_bob: number;
  status: string;
  distance_km?: number;
  views?: number;
};

export function searchProducts<T extends Searchable>(items: T[], query: SearchQuery): T[] {
  let found = items.filter((p) => p.status === "Activo" || p.status === "Reservado");
  const q = query.q.trim().toLowerCase();
  if (q) {
    found = found.filter(
      (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.zone.toLowerCase().includes(q),
    );
  }
  if (query.category) found = found.filter((p) => p.category === query.category);
  const sorted = [...found];
  if (query.sort === "precio_asc") sorted.sort((a, b) => a.price_bob - b.price_bob);
  else if (query.sort === "precio_desc") sorted.sort((a, b) => b.price_bob - a.price_bob);
  else if (query.sort === "cercanos") sorted.sort((a, b) => (a.distance_km ?? 5) - (b.distance_km ?? 5));
  else sorted.sort((a, b) => (a.status === "Activo" ? 0 : 1) - (b.status === "Activo" ? 0 : 1) || (b.views ?? 0) - (a.views ?? 0));
  return sorted;
}
