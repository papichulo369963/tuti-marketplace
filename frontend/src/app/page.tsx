"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Headphones,
  Home as HomeIcon,
  Laptop,
  Lock,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Trophy,
  Footprints,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PagoProtegidoSheet } from "@/components/PagoProtegidoSheet";
import { ProductCard } from "@/components/ProductCard";
import { apiFetch, Order, Product } from "@/lib/api";
import { formatBsCard, formatDeliveryCode } from "@/lib/format";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Celulares: <Smartphone className="w-5 h-5" />,
  Audio: <Headphones className="w-5 h-5" />,
  Computación: <Laptop className="w-5 h-5" />,
  Hogar: <HomeIcon className="w-5 h-5" />,
  Moda: <Shirt className="w-5 h-5" />,
  Calzado: <Footprints className="w-5 h-5" />,
  Belleza: <Sparkles className="w-5 h-5" />,
  Deportes: <Trophy className="w-5 h-5" />,
};

export default function InicioPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [prodRes, meRes] = await Promise.all([
        apiFetch<{ products: Product[]; categories: Array<{ id: string; name: string }> }>("/api/products"),
        apiFetch<{ active_order: Order | null }>("/api/auth/me"),
      ]);
      setProducts(prodRes.products);
      setCategories(prodRes.categories);
      setActiveOrder(meRes.active_order);
    } catch (e: any) {
      setError(e.message || "Algo salió mal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleSave = async (id: string) => {
    try {
      const res = await apiFetch<{ saved: boolean }>(`/api/products/${id}/toggle-save`, { method: "POST" });
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, saved: res.saved } : p)));
    } catch {}
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/catalogo?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AppShell>
      {/* Mobile Search Bar */}
      <form onSubmit={handleSearch} className="md:hidden mb-4 relative">
        <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca en Santa Cruz"
          aria-label="Busca en Santa Cruz"
          className="w-full h-11 pl-10 pr-4 rounded-full bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary"
        />
      </form>

      {/* Active Order Banner (Fix Spec 10 · 2) */}
      {activeOrder && (
        <Link
          href={`/pedidos/${encodeURIComponent(activeOrder.id)}`}
          className="mb-5 flex items-center justify-between gap-3 p-3.5 rounded-md bg-secondary-container text-on-secondary-container border border-secondary/20 hover:opacity-95 transition-opacity"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-white/70 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-on-secondary-container" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-mono font-bold truncate">
                {activeOrder.id} · Pago retenido
              </p>
              <p className="text-sm font-semibold truncate">
                {activeOrder.product_title} · Código {formatDeliveryCode(activeOrder.delivery_code)}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold whitespace-nowrap inline-flex items-center gap-0.5 shrink-0">
            Ver código <ChevronRight className="w-4 h-4" />
          </span>
        </Link>
      )}

      {/* Categories Row (8 icons, horizontal scroll) */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-on-surface">Categorías</h2>
          <Link href="/catalogo" className="text-sm font-semibold text-primary inline-flex items-center gap-0.5">
            Ver todo <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalogo?category=${encodeURIComponent(cat.id)}`}
              className="flex flex-col items-center gap-1.5 min-w-[76px] p-2.5 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors shrink-0"
            >
              <span className="w-10 h-10 rounded-full bg-surface-container-low text-primary flex items-center justify-center">
                {CATEGORY_ICONS[cat.id] || <Smartphone className="w-5 h-5" />}
              </span>
              <span className="text-xs font-semibold text-on-surface text-center">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Cerca de ti Grid */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Cerca de ti en Santa Cruz</h2>
            <p className="text-xs text-on-surface-variant">Productos verificados hasta Bs 500</p>
          </div>
          <Link href="/descubrir" className="btn-outline px-3.5 py-2 text-xs font-semibold">
            Modo Descubrir
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-md bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 rounded-md bg-surface-container-lowest border border-outline-variant text-center">
            <p className="font-semibold text-on-surface mb-1">Algo salió mal</p>
            <p className="text-sm text-on-surface-variant mb-3">{error}</p>
            <button type="button" onClick={loadData} className="btn-primary px-5 py-2.5 text-sm font-semibold">
              Reintentar
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {products.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} onToggleSave={handleToggleSave} />
            ))}
          </div>
        )}
      </section>

      {/* Más buscado esta semana */}
      {products.length > 4 && (
        <section className="mb-8">
          <h2 className="font-display text-lg font-bold text-on-surface mb-3">Más buscado esta semana</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {products.slice(4, 10).map((p) => (
              <Link
                key={p.id}
                href={`/producto/${p.id}`}
                className="min-w-[180px] max-w-[180px] bg-surface-container-lowest rounded-md border border-outline-variant p-2.5 hover:border-outline shrink-0"
              >
                <img src={p.images[0]} alt={p.title} className="w-full aspect-square object-cover rounded mb-2" />
                <p className="font-display font-bold text-base text-on-surface">{formatBsCard(p.price_bob)}</p>
                <p className="text-xs font-semibold text-on-surface line-clamp-1">{p.title}</p>
                <p className="text-xs text-on-surface-variant">{p.zone}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Compact Pago protegido Info Card */}
      <section className="p-4 rounded-md bg-surface-container-lowest border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-tertiary-container text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-on-surface">Todas tus compras cuentan con Pago protegido</p>
            <p className="text-xs text-on-surface-variant">
              El dinero queda retenido hasta que recibes el producto. Comisión fija de 0,5% por lado.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="btn-outline px-4 py-2 text-xs font-semibold shrink-0"
        >
          Cómo funciona
        </button>
      </section>

      <PagoProtegidoSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </AppShell>
  );
}
