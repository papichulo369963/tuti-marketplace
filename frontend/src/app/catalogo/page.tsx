"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { apiFetch, Product } from "@/lib/api";

function CatalogoContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "Todas");
  const [condition, setCondition] = useState("");
  const [zone, setZone] = useState("");
  const [delivery, setDelivery] = useState("");
  const [acceptsOffers, setAcceptsOffers] = useState(false);
  const [maxPrice, setMaxPrice] = useState(500);
  const [sort, setSort] = useState("relevantes");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category && category !== "Todas") params.set("category", category);
      if (condition) params.set("condition", condition);
      if (zone) params.set("zone", zone);
      if (delivery) params.set("delivery", delivery);
      if (acceptsOffers) params.set("accepts_offers", "true");
      if (maxPrice < 500) params.set("max_price", String(maxPrice));
      params.set("sort", sort);

      const res = await apiFetch<{
        products: Product[];
        categories: Array<{ id: string; name: string }>;
        zones: string[];
      }>(`/api/products?${params.toString()}`);
      setProducts(res.products);
      setCategories(res.categories);
      setZones(res.zones);
    } finally {
      setLoading(false);
    }
  }, [q, category, condition, zone, delivery, acceptsOffers, maxPrice, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleToggleSave = async (id: string) => {
    const res = await apiFetch<{ saved: boolean }>(`/api/products/${id}/toggle-save`, { method: "POST" });
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, saved: res.saved } : p)));
  };

  const clearFilters = () => {
    setQ("");
    setCategory("Todas");
    setCondition("");
    setZone("");
    setDelivery("");
    setAcceptsOffers(false);
    setMaxPrice(500);
    setSort("relevantes");
  };

  const filterControls = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-base">Filtros</h2>
        <button type="button" onClick={clearFilters} className="text-xs font-semibold text-primary">
          Limpiar
        </button>
      </div>

      <div>
        <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Categoría</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full h-11 px-3 rounded-md border border-outline-variant bg-surface-container-lowest text-sm"
        >
          <option value="Todas">Todas</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Estado</label>
        <div className="flex flex-wrap gap-1.5">
          {["", "Nuevo", "como nuevo", "buen estado"].map((st) => (
            <button
              key={st || "all"}
              type="button"
              onClick={() => setCondition(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                condition === st ? "bg-primary text-white" : "bg-surface-container text-on-surface"
              }`}
            >
              {st === "" ? "Todos" : st === "Nuevo" ? "Nuevo" : `Usado · ${st}`}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
          Precio máximo: Bs {maxPrice}
        </label>
        <input
          type="range"
          min={20}
          max={500}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Zona en Santa Cruz</label>
        <select
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          className="w-full h-11 px-3 rounded-md border border-outline-variant bg-surface-container-lowest text-sm"
        >
          <option value="">Toda la ciudad</option>
          {zones.map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Entrega</label>
        <div className="flex gap-2">
          {[
            { id: "", label: "Cualquiera" },
            { id: "en_mano", label: "En mano" },
            { id: "envio", label: "Envío" },
          ].map((d) => (
            <button
              key={d.id || "any"}
              type="button"
              onClick={() => setDelivery(d.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                delivery === d.id ? "bg-primary text-white" : "bg-surface-container text-on-surface"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
        <span className="text-sm font-semibold text-on-surface">Acepta ofertas</span>
        <input
          type="checkbox"
          checked={acceptsOffers}
          onChange={(e) => setAcceptsOffers(e.target.checked)}
          className="w-5 h-5 accent-primary"
        />
      </label>
    </div>
  );

  return (
    <AppShell title="Catálogo" backHref="/" hideBottomNav={false}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar en el catálogo"
            className="w-full h-11 pl-10 pr-4 rounded-full bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-outline px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filtros
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Ordenar"
            className="h-11 px-3.5 rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold"
          >
            <option value="relevantes">Más relevantes</option>
            <option value="cercanos">Más cercanos</option>
            <option value="precio_asc">Menor precio</option>
            <option value="precio_desc">Mayor precio</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="hidden lg:block lg:col-span-3 bg-surface-container-lowest rounded-md border border-outline-variant p-4 h-fit sticky top-24">
          {filterControls}
        </aside>

        <div className="lg:col-span-9">
          <p className="text-xs font-semibold text-on-surface-variant mb-3">
            {products.length} productos en Santa Cruz
          </p>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 rounded-md bg-surface-container animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="p-8 rounded-md bg-surface-container-lowest border border-outline-variant text-center">
              <p className="font-display font-bold text-base mb-1">No encontramos resultados</p>
              <p className="text-sm text-on-surface-variant mb-4">
                Prueba con otras palabras o limpia los filtros activos.
              </p>
              <button type="button" onClick={clearFilters} className="btn-primary px-5 py-2.5 text-sm font-semibold">
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onToggleSave={handleToggleSave} />
              ))}
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end lg:hidden">
          <div className="bg-surface-container-lowest w-full rounded-t-xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Cerrar filtros"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary w-full py-3 mt-5 text-sm font-semibold"
            >
              Ver {products.length} resultados
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Cargando catálogo...</div>}>
      <CatalogoContent />
    </Suspense>
  );
}
