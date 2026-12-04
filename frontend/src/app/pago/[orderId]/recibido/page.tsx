"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { Lock, MessageCircle, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch, Order } from "@/lib/api";
import { formatBsExact, formatDeliveryCode } from "@/lib/format";

export default function PagoRecibidoPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}`).then((d) => setOrder(d.order));
  }, [orderId]);

  return (
    <AppShell title="Pago recibido" backHref="/pedidos" hideBottomNav>
      {!order ? (
        <div className="h-80 rounded-xl bg-surface-container animate-pulse max-w-md mx-auto" />
      ) : (
        <div className="max-w-md mx-auto bg-surface-container-lowest rounded-xl border border-outline-variant p-6 text-center space-y-5">
          <img
            src="/illustrations/pago-recibido.png"
            alt="Pago recibido y retenido en TUTI"
            className="w-48 h-48 mx-auto object-contain mix-blend-multiply select-none pointer-events-none"
          />

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-white text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Pago protegido
            </span>
            <h1 className="font-display text-2xl font-bold text-on-surface">
              Pagaste {formatBsExact(order.buyer_paid_bob)}
            </h1>
            <p className="text-sm text-on-surface-variant">
              Tu dinero queda retenido hasta que recibas el producto.
            </p>
          </div>

          {order.delivery_type === "en_mano" && order.delivery_code ? (
            <div className="p-4 rounded-xl bg-secondary-container text-on-secondary-container space-y-1">
              <p className="text-xs font-bold flex items-center justify-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Tu código de entrega
              </p>
              <p className="font-mono text-2xl font-bold tracking-widest">
                {formatDeliveryCode(order.delivery_code)}
              </p>
              <p className="text-xs">Dáselo al vendedor solo después de revisar el producto.</p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-surface-container-low text-xs text-on-surface-variant">
              El vendedor ({order.seller_handle}) ya fue avisado y tiene 48 horas para despachar tu pedido.
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <Link
              href={`/pedidos/${encodeURIComponent(order.id)}`}
              className="btn-primary block w-full py-3 text-sm font-semibold"
            >
              Ver pedido
            </Link>
            <Link
              href="/mensajes"
              className="btn-outline w-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> Escribir a {order.seller_handle}
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
