"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Heart } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch, Product } from "@/lib/api";
import { formatBsCard } from "@/lib/format";

interface PriceAlert {
  id: string;
  query: string;
  max_price_bob: number;
  active: boolean;
}

export default function GuardadosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [tab, setTab] = useState<"productos" | "alertas">("productos");

  const load = () => {
    apiFetch<{ products: Product[]; price_alerts: PriceAlert[] }>("/api/products/saved/list").then((d) => {
      setProducts(d.products);
      setAlerts(d.price_alerts);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const removeSave = async (id: string) => {
    await apiFetch(`/api/products/${id}/toggle-save`, { method: "POST" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleAlert = async (id: string) => {
    const res = await apiFetch<{ alert: PriceAlert }>(`/api/price-alerts/${id}/toggle`, { method: "POST" });
    setAlerts((prev) => prev.map((a) => (a.id === id ? res.alert : a)));
  };

  return (
    <AppShell title="Guardados" backHref="/perfil" hideBottomNav>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("productos")}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === "productos" ? "bg-primary text-white" : "bg-surface-container-lowest border border-outline-variant"
            }`}
          >
            Productos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("alertas")}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === "alertas" ? "bg-primary text-white" : "bg-surface-container-lowest border border-outline-variant"
            }`}
          >
            Alertas de precio ({alerts.length})
          </button>
        </div>

        {tab === "productos" ? (
          products.length === 0 ? (
            <div className="p-8 rounded-xl bg-surface-container-lowest border border-outline-variant text-center space-y-3">
              <p className="font-display font-bold">Guarda productos para seguir su precio</p>
              <Link href="/descubrir" className="btn-primary inline-block px-5 py-2.5 text-sm font-semibold">
                Explorar Descubrir
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-3.5 flex items-center gap-3.5">
                  <Link href={`/producto/${p.id}`} className="flex items-center gap-3.5 flex-1 min-w-0">
                    <img src={p.images[0]} alt={p.title} className="w-16 h-16 rounded-md object-cover border border-outline-variant shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{p.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-display font-bold text-base">{formatBsCard(p.price_bob)}</span>
                        {p.previous_price_bob && p.previous_price_bob > p.price_bob && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-tertiary-container text-white">
                            Bajó Bs {p.previous_price_bob - p.price_bob}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant">{p.zone}</p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeSave(p.id)}
                    aria-label={`Quitar ${p.title}`}
                    className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
                  >
                    <Heart className="w-5 h-5 fill-primary text-primary" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant">
            {alerts.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-bold">{a.query}</p>
                    <p className="text-xs text-on-surface-variant">Te avisamos cuando aparezcan coincidencias</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={a.active}
                  onChange={() => toggleAlert(a.id)}
                  aria-label={`Activar alerta ${a.query}`}
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
