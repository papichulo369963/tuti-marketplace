"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OrderStatePill } from "@/components/StatusPill";
import { apiFetch, Order } from "@/lib/api";
import { formatBsExact, formatDeliveryCode } from "@/lib/format";

export default function DetallePedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Confirm receipt modal (3 checks per Fix Spec 5.2)
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checks, setChecks] = useState([false, false, false]);

  // Seller dispatch / delivery code
  const [dispatchNote, setDispatchNote] = useState("");
  const [sellerCodeInput, setSellerCodeInput] = useState("");
  const [actionError, setActionError] = useState("");

  // Rating modal
  const [rateOpen, setRateOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [rateTags, setRateTags] = useState<string[]>(["Como en las fotos"]);
  const [rateComment, setRateComment] = useState("");

  const loadOrder = useCallback(async () => {
    const res = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`);
    setOrder(res.order);
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (!order) {
    return (
      <AppShell title="Pedido" backHref="/pedidos" hideBottomNav>
        <div className="h-72 rounded-xl bg-surface-container animate-pulse max-w-2xl mx-auto" />
      </AppShell>
    );
  }

  const isBuyer = order.buyer_handle === "@alex.rivera";
  const isSeller = order.seller_handle === "@alex.rivera";
  const allChecked = checks.every(Boolean);

  const handleConfirmReceipt = async () => {
    setActionError("");
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/confirm-receipt`, { method: "POST" });
      setConfirmOpen(false);
      await loadOrder();
      setRateOpen(true);
    } catch (e: any) {
      setActionError(e.message);
    }
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/dispatch`, {
        method: "POST",
        body: JSON.stringify({ courier_note: dispatchNote }),
      });
      await loadOrder();
    } catch (e: any) {
      setActionError(e.message);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/verify-delivery-code`, {
        method: "POST",
        body: JSON.stringify({ code: sellerCodeInput }),
      });
      await loadOrder();
    } catch (e: any) {
      setActionError(e.message);
    }
  };

  const handleSubmitRate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/rate`, {
      method: "POST",
      body: JSON.stringify({ stars, tags: rateTags, comment: rateComment }),
    });
    setRateOpen(false);
    await loadOrder();
  };

  return (
    <AppShell title={`Pedido ${order.id}`} backHref="/pedidos" hideBottomNav>
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Top Status Card */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
          <div className="flex items-center justify-between">
            <OrderStatePill state={order.state} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-tertiary">
              <ShieldCheck className="w-4 h-4" /> Pago protegido
            </span>
          </div>
          <p className="text-sm font-bold text-on-surface">{order.deadline_label}</p>
        </div>

        {/* En mano Delivery Code (Buyer view) */}
        {isBuyer && order.delivery_type === "en_mano" && order.delivery_code && order.state === "Pagado (retenido)" && (
          <div className="bg-secondary-container text-on-secondary-container rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold flex items-center gap-1.5">
                <Lock className="w-4 h-4" /> Código de entrega en mano
              </p>
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                className="text-xs font-bold inline-flex items-center gap-1 underline"
              >
                {showCode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showCode ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <p className="font-mono text-2xl font-bold tracking-widest">
              {showCode ? formatDeliveryCode(order.delivery_code) : "••• •••"}
            </p>
            <p className="text-xs">Dáselo al vendedor solo después de revisar el producto.</p>
          </div>
        )}

        {/* Seller actions for active orders */}
        {isSeller && order.state === "Pagado (retenido)" && (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3">
            {order.delivery_type === "en_mano" ? (
              <form onSubmit={handleVerifyCode} className="space-y-2.5">
                <h2 className="font-display font-bold text-sm">Entrega en mano: ingresar código</h2>
                <p className="text-xs text-on-surface-variant">
                  Pide el código de 6 dígitos al comprador después de que revise el producto.
                </p>
                <input
                  type="text"
                  value={sellerCodeInput}
                  onChange={(e) => setSellerCodeInput(e.target.value)}
                  placeholder="Ej. 482910"
                  className="w-full h-11 px-3 rounded-md border border-outline-variant font-mono text-lg"
                />
                <button type="submit" className="btn-primary w-full py-3 text-sm font-semibold">
                  Confirmar entrega con código
                </button>
              </form>
            ) : (
              <form onSubmit={handleDispatch} className="space-y-2.5">
                <h2 className="font-display font-bold text-sm flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-primary" /> Registrar despacho
                </h2>
                <input
                  type="text"
                  value={dispatchNote}
                  onChange={(e) => setDispatchNote(e.target.value)}
                  placeholder="Quién lo lleva o guía de seguimiento (opcional)"
                  className="w-full h-11 px-3 rounded-md border border-outline-variant text-sm"
                />
                <button type="submit" className="btn-primary w-full py-3 text-sm font-semibold">
                  Marcar despachado
                </button>
              </form>
            )}
          </div>
        )}

        {actionError && (
          <div className="p-3 rounded-md bg-error-container text-on-error-container text-xs font-semibold">
            {actionError}
          </div>
        )}

        {/* Timeline (Fix Spec 2.6) */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
          <h2 className="font-display font-bold text-sm mb-3">Seguimiento</h2>
          <ol className="space-y-3">
            {order.timeline.map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    t.done ? "bg-tertiary text-white" : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {t.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </span>
                <div className="flex-1 flex items-baseline justify-between gap-2 text-xs">
                  <span className={t.done ? "font-bold text-on-surface" : "text-on-surface-variant"}>{t.step}</span>
                  <span className="text-on-surface-variant">{t.at}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Dispatch Photo */}
        {order.dispatch_photo && (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex items-center gap-3">
            <img src={order.dispatch_photo} alt="Foto de despacho" className="w-16 h-16 rounded-md object-cover border border-outline-variant" />
            <div>
              <p className="text-xs font-bold">Foto de despacho del vendedor</p>
              <p className="text-xs text-on-surface-variant">{order.dispatch_note || "Paquete sellado"}</p>
            </div>
          </div>
        )}

        {/* Product & Counterpart */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3">
          <div className="flex items-center gap-3">
            <img src={order.product_image} alt={order.product_title} className="w-14 h-14 rounded-md object-cover border border-outline-variant" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{order.product_title}</p>
              <p className="text-xs text-on-surface-variant">{order.delivery_label}</p>
            </div>
            <Link href="/mensajes" aria-label="Chat" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-primary" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setShowBreakdown((v) => !v)}
            className="text-xs font-semibold text-primary"
          >
            {showBreakdown ? "Ocultar desglose" : "Ver desglose de montos"}
          </button>

          {showBreakdown && (
            <div className="pt-2 border-t border-outline-variant space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Precio acordado</span>
                <span>{formatBsExact(order.agreed_price_bob)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Comisión TUTI (0,5%)</span>
                <span>{formatBsExact(isBuyer ? order.buyer_fee_bob : order.seller_fee_bob)}</span>
              </div>
              {order.shipping_bob > 0 && (
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Envío del vendedor</span>
                  <span>{formatBsExact(order.shipping_bob)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-1">
                <span>{isBuyer ? "Total pagado" : "Recibes"}</span>
                <span>{formatBsExact(isBuyer ? order.buyer_paid_bob : order.seller_gets_bob)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Buyer Action CTAs */}
        {isBuyer && (order.state === "Despachado" || order.state === "Entregado") && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-primary w-full py-3.5 text-sm font-bold"
          >
            Liberar pago
          </button>
        )}

        {order.state === "Liberado" && ((isBuyer && !order.buyer_rated) || (isSeller && !order.seller_rated)) && (
          <button
            type="button"
            onClick={() => setRateOpen(true)}
            className="btn-primary w-full py-3 text-sm font-bold"
          >
            Calificar {isBuyer ? "al vendedor" : "al comprador"}
          </button>
        )}

        {order.state === "En reclamo" && order.claim_id && (
          <Link
            href={`/reclamos/${order.claim_id}`}
            className="btn-outline block w-full py-3 text-center text-sm font-bold"
          >
            Ver reclamo {order.claim_id}
          </Link>
        )}

        {isBuyer && ["Pagado (retenido)", "Despachado", "Entregado"].includes(order.state) && (
          <div className="text-center pt-1">
            <Link
              href={`/reclamos/nuevo/${encodeURIComponent(order.id)}`}
              className="text-xs font-semibold text-error hover:underline"
            >
              Tengo un problema
            </Link>
          </div>
        )}
      </div>

      {/* Confirmar recepción modal (3 checks per Fix Spec 5.2) */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-container-lowest w-full sm:max-w-md rounded-t-xl sm:rounded-xl border border-outline-variant p-5 space-y-4">
            <img
              src="/illustrations/confirmar-recepcion.png"
              alt="Confirmar recepción"
              className="w-28 h-28 mx-auto object-contain mix-blend-multiply select-none pointer-events-none"
            />
            <h2 className="font-display font-bold text-lg text-center">¿Recibiste todo bien?</h2>
            <div className="space-y-2.5">
              {["Es el producto de las fotos", "El estado coincide", "Funciona"].map((label, idx) => (
                <label key={label} className="flex items-center gap-3 p-3 rounded-md bg-surface-container-low cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={checks[idx]}
                    onChange={() => setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                    className="w-5 h-5 accent-tertiary"
                  />
                  {label}
                </label>
              ))}
            </div>
            <p className="text-xs text-on-surface-variant bg-surface-container p-3 rounded-md">
              Al liberar, transferimos {formatBsExact(order.seller_gets_bob)} a {order.seller_handle}. No se puede deshacer.
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={!allChecked}
                onClick={handleConfirmReceipt}
                className="btn-tertiary w-full py-3 text-sm font-bold disabled:opacity-40"
              >
                Liberar pago
              </button>
              <Link
                href={`/reclamos/nuevo/${encodeURIComponent(order.id)}`}
                className="text-center text-xs font-semibold text-error py-1"
              >
                Tengo un problema
              </Link>
              <button type="button" onClick={() => setConfirmOpen(false)} className="btn-outline w-full py-2.5 text-xs font-semibold">
                Volver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating modal (Fix Spec 5.3) */}
      {rateOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSubmitRate}
            className="bg-surface-container-lowest w-full sm:max-w-md rounded-t-xl sm:rounded-xl border border-outline-variant p-5 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-center">
              ¿Cómo fue tu experiencia con {isBuyer ? order.seller_handle : order.buyer_handle}?
            </h2>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStars(s)}
                  aria-label={`${s} estrellas`}
                  className="p-1"
                >
                  <Star className={`w-8 h-8 ${s <= stars ? "text-secondary fill-secondary-container" : "text-outline-variant"}`} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {["Como en las fotos", "Rápido", "Amable", "Buen empaque"].map((tag) => {
                const active = rateTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setRateTags((prev) => (active ? prev.filter((x) => x !== tag) : [...prev, tag]))
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      active ? "bg-primary text-white" : "bg-surface-container text-on-surface"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <textarea
              value={rateComment}
              onChange={(e) => setRateComment(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Comentario opcional (máx. 300 caracteres)"
              className="w-full p-3 rounded-md border border-outline-variant text-sm"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setRateOpen(false)} className="btn-outline flex-1 py-2.5 text-sm font-semibold">
                Ahora no
              </button>
              <button type="submit" className="btn-primary flex-1 py-2.5 text-sm font-semibold">
                Enviar
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
