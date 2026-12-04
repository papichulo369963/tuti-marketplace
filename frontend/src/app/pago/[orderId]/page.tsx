"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Download, RefreshCw, Share2, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch, Order } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

export default function PagoQrPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 48);
  const [detecting, setDetecting] = useState(false);
  const [expired, setExpired] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}`).then((d) => {
      setOrder(d.order);
      if (d.order.state === "Pagado (retenido)") {
        router.replace(`/pago/${encodeURIComponent(d.order.id)}/recibido`);
      } else if (d.order.state === "Expirado") {
        setExpired(true);
      }
    });
  }, [orderId, router]);

  useEffect(() => {
    if (expired) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setExpired(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [expired]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const handleSimulateBankWebhook = async () => {
    if (!order) return;
    setDetecting(true);
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/simulate-qr-webhook`, {
        method: "POST",
      });
      setTimeout(() => {
        router.push(`/pago/${encodeURIComponent(order.id)}/recibido`);
      }, 650);
    } catch {
      setDetecting(false);
    }
  };

  return (
    <AppShell title="Paga con QR" backHref={order ? `/checkout/${order.product_id}` : "/"} hideBottomNav>
      {!order ? (
        <div className="h-80 rounded-xl bg-surface-container animate-pulse max-w-3xl mx-auto" />
      ) : expired ? (
        <div className="max-w-md mx-auto bg-surface-container-lowest rounded-xl border border-outline-variant p-6 text-center space-y-4">
          <Clock className="w-12 h-12 text-error mx-auto" />
          <h2 className="font-display text-xl font-bold">El QR venció</h2>
          <p className="text-sm text-on-surface-variant">
            Este QR venció. No se hizo ningún cobro. Si ya pagaste, te lo devolvemos automáticamente.
          </p>
          <button
            type="button"
            onClick={() => router.push(`/checkout/${order.product_id}`)}
            className="btn-primary w-full py-3 text-sm font-semibold"
          >
            Generar nuevo QR
          </button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Column: QR & Auto Detection (D2) */}
          <div className="md:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-white text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Pago protegido · <span className="font-mono">{order.id}</span>
            </div>

            <div>
              <p className="text-xs text-on-surface-variant">Monto exacto a pagar</p>
              <p className="font-display text-3xl font-bold text-on-surface">
                {formatBsExact(order.buyer_paid_bob)}
              </p>
            </div>

            {/* Clean Dense QR Simple SVG */}
            <div className="p-4 rounded-xl bg-white border-2 border-outline-variant">
              <svg viewBox="0 0 180 180" className="w-48 h-48" aria-label={`Código QR para ${order.id}`}>
                <rect width="180" height="180" fill="#FFFFFF" />
                <rect x="10" y="10" width="42" height="42" fill="none" stroke="#1F1A19" strokeWidth="6" />
                <rect x="22" y="22" width="18" height="18" fill="#1F1A19" />
                <rect x="128" y="10" width="42" height="42" fill="none" stroke="#1F1A19" strokeWidth="6" />
                <rect x="140" y="22" width="18" height="18" fill="#1F1A19" />
                <rect x="10" y="128" width="42" height="42" fill="none" stroke="#1F1A19" strokeWidth="6" />
                <rect x="22" y="140" width="18" height="18" fill="#1F1A19" />
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((r) =>
                  [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => {
                    if ((r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3)) return null;
                    const on = (r * 7 + c * 11 + order.id.charCodeAt(order.id.length - 1)) % 3 !== 0;
                    return on ? (
                      <rect key={`${r}-${c}`} x={20 + c * 16} y={20 + r * 16} width="11" height="11" fill="#1F1A19" />
                    ) : null;
                  })
                )}
                <rect x="76" y="76" width="28" height="28" rx="6" fill="#B10806" />
                <text x="90" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">TT</text>
              </svg>
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
              <Clock className="w-3.5 h-3.5" /> El QR vence en {mins}:{secs}
            </p>

            {/* Static bank row (Fix Spec 10 · 4.1) */}
            <div className="w-full pt-1">
              <p className="text-xs text-on-surface-variant mb-2">Funciona con tu banco</p>
              <div className="flex items-center justify-center gap-3 text-xs font-bold text-on-surface-variant">
                <span className="px-2.5 py-1 rounded bg-surface-container">Banco Unión</span>
                <span className="px-2.5 py-1 rounded bg-surface-container">BNB</span>
                <span className="px-2.5 py-1 rounded bg-surface-container">BMSC</span>
                <span className="px-2.5 py-1 rounded bg-surface-container">Yape / Tigo</span>
              </div>
            </div>

            {detecting ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-tertiary py-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Esperando confirmación del banco...
              </div>
            ) : (
              <p className="text-xs text-on-surface-variant">
                Detectaremos tu pago automáticamente en cuanto lo apruebe tu banco.
              </p>
            )}

            <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
              <button type="button" className="btn-primary py-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5">
                <Download className="w-4 h-4" /> Descargar QR
              </button>
              <button type="button" className="btn-outline py-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5">
                <Share2 className="w-4 h-4" /> Compartir
              </button>
            </div>
          </div>

          {/* Right Column: Summary & Demo Webhook Trigger */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base">Detalle de tu compra</h2>
                <button
                  type="button"
                  onClick={() => setShowBreakdown((v) => !v)}
                  className="text-xs font-semibold text-primary"
                >
                  {showBreakdown ? "Ocultar" : "Ver desglose"}
                </button>
              </div>
              <p className="text-sm font-semibold">{order.product_title}</p>
              <p className="text-xs text-on-surface-variant">{order.delivery_label}</p>

              {showBreakdown && (
                <div className="pt-2 border-t border-outline-variant space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Producto</span>
                    <span>{formatBsExact(order.agreed_price_bob)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Comisión TUTI (0,5%)</span>
                    <span>{formatBsExact(order.buyer_fee_bob)}</span>
                  </div>
                  {order.shipping_bob > 0 && (
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Envío del vendedor</span>
                      <span>{formatBsExact(order.shipping_bob)}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-outline-variant flex justify-between font-bold text-sm">
                <span>Total</span>
                <span>{formatBsExact(order.buyer_paid_bob)}</span>
              </div>
            </div>

            {/* Sandbox Bank Webhook Trigger (reemplaza el botón manual en pruebas locales) */}
            <div className="p-4 rounded-xl border border-dashed border-outline bg-surface-container-low space-y-2">
              <p className="text-xs font-bold text-on-surface">Simulador de entorno demo</p>
              <p className="text-xs text-on-surface-variant">
                En producción el banco confirma vía webhook automático. Aquí puedes simular esa notificación bancaria:
              </p>
              <button
                type="button"
                disabled={detecting}
                onClick={handleSimulateBankWebhook}
                className="btn-tertiary w-full py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Simular confirmación bancaria
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
