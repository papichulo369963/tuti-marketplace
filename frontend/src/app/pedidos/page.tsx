"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OrderStatePill } from "@/components/StatusPill";
import { apiFetch, Order } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

const STATUS_FILTERS = ["Activos", "Por calificar", "En reclamo", "Finalizados"];

export default function PedidosPage() {
  const [role, setRole] = useState<"Compras" | "Ventas">("Compras");
  const [status, setStatus] = useState("Activos");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ orders: Order[] }>(`/api/orders?role=${role}&status=${encodeURIComponent(status)}`)
      .then((d) => setOrders(d.orders))
      .finally(() => setLoading(false));
  }, [role, status]);

  return (
    <AppShell title="Pedidos">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Compras | Ventas Switch (Fix Spec 7.6) */}
        <div className="flex bg-surface-container rounded-full p-1 border border-outline-variant">
          {(["Compras", "Ventas"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-colors ${
                role === r ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                status === s
                  ? "bg-primary text-white"
                  : "bg-surface-container-lowest border border-outline-variant text-on-surface"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 rounded-xl bg-surface-container-lowest border border-outline-variant text-center space-y-3">
            <p className="font-display font-bold text-base">No tienes pedidos en {status.toLowerCase()}</p>
            <Link href="/catalogo" className="btn-primary inline-block px-5 py-2.5 text-sm font-semibold">
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <Link
                key={o.id}
                href={`/pedidos/${encodeURIComponent(o.id)}`}
                className="block bg-surface-container-lowest rounded-xl border border-outline-variant p-4 hover:border-outline transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={o.product_image}
                    alt={o.product_title}
                    className="w-16 h-16 rounded-md object-cover border border-outline-variant shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-on-surface-variant">{o.id}</span>
                      <OrderStatePill state={o.state} />
                    </div>
                    <p className="font-bold text-sm text-on-surface truncate">{o.product_title}</p>
                    <p className="font-display font-bold text-base text-on-surface mt-0.5">
                      {formatBsExact(role === "Compras" ? o.buyer_paid_bob : o.seller_gets_bob)}
                    </p>
                    <div className="flex items-center justify-between mt-1.5 text-xs">
                      <span className="text-primary font-semibold truncate">{o.deadline_label}</span>
                      <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
