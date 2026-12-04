"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, MapPin, ShieldCheck, Truck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch, Product } from "@/lib/api";
import { calcAmounts, formatBsCard, formatBsExact } from "@/lib/format";

function CheckoutContent({ productId }: { productId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const agreedParam = searchParams.get("agreed");

  const [product, setProduct] = useState<Product | null>(null);
  const [deliveryType, setDeliveryType] = useState<"en_mano" | "envio">("en_mano");
  const [address, setAddress] = useState("Calle 8 Este #24, Equipetrol");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ product: Product }>(`/api/products/${productId}`).then((d) => {
      setProduct(d.product);
      if (!d.product.delivery_en_mano && d.product.delivery_envio) {
        setDeliveryType("envio");
      }
    });
  }, [productId]);

  if (!product) {
    return (
      <AppShell title="Resumen de compra" backHref={`/producto/${productId}`} hideBottomNav>
        <div className="h-64 rounded-xl bg-surface-container animate-pulse max-w-2xl mx-auto" />
      </AppShell>
    );
  }

  const agreedPrice = agreedParam ? Number(agreedParam) : product.price_bob;
  const shipping = deliveryType === "envio" ? product.shipping_bob : 0;
  const amounts = calcAmounts(agreedPrice, shipping);

  const handleCreateOrder = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await apiFetch<{ order: { id: string } }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          product_id: product.id,
          delivery_type: deliveryType,
          agreed_price_bob: agreedParam ? agreedPrice : null,
          address_text: deliveryType === "envio" ? address : undefined,
          meeting_note: note,
        }),
      });
      router.push(`/pago/${encodeURIComponent(res.order.id)}`);
    } catch (e: any) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Entrega y resumen" backHref={`/producto/${product.id}`} hideBottomNav>
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Product summary */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex items-center gap-3.5">
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-16 h-16 rounded-md object-cover border border-outline-variant shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm text-on-surface truncate">{product.title}</p>
            <p className="text-xs text-on-surface-variant">{product.condition} · {product.seller?.name}</p>
            {agreedParam && agreedPrice < product.price_bob && (
              <p className="text-xs font-semibold text-tertiary mt-0.5">
                Precio acordado {formatBsCard(agreedPrice)}{" "}
                <span className="line-through text-on-surface-variant">{formatBsCard(product.price_bob)}</span>
              </p>
            )}
          </div>
        </div>

        {/* Delivery Options (Fix Spec 10 · 4) */}
        <section className="space-y-2.5">
          <h2 className="font-display font-bold text-base">¿Cómo lo recibes?</h2>

          {product.delivery_en_mano && (
            <label
              className={`block p-4 rounded-xl border cursor-pointer bg-surface-container-lowest ${
                deliveryType === "en_mano" ? "border-primary ring-1 ring-primary" : "border-outline-variant"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryType === "en_mano"}
                    onChange={() => setDeliveryType("en_mano")}
                    className="mt-1 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-primary" /> Entrega en mano
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Elige un lugar público de día en {product.zone}. Sin costo.
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-on-surface">Bs 0</span>
              </div>
              {deliveryType === "en_mano" && (
                <div className="mt-3 pl-7">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Nota opcional para coordinar
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej. Puedo mañana desde las 16:00"
                    className="w-full h-10 px-3 rounded-md border border-outline-variant text-sm"
                  />
                </div>
              )}
            </label>
          )}

          {product.delivery_envio && (
            <label
              className={`block p-4 rounded-xl border cursor-pointer bg-surface-container-lowest ${
                deliveryType === "envio" ? "border-primary ring-1 ring-primary" : "border-outline-variant"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryType === "envio"}
                    onChange={() => setDeliveryType("envio")}
                    className="mt-1 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-primary" /> Envío del vendedor
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      El vendedor lo despacha a tu dirección en Santa Cruz.
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-on-surface">{formatBsCard(product.shipping_bob)}</span>
              </div>
              {deliveryType === "envio" && (
                <div className="mt-3 pl-7">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Dirección de entrega
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-outline-variant text-sm"
                  />
                </div>
              )}
            </label>
          )}

          {/* Future disabled placeholders */}
          <div className="p-3.5 rounded-xl border border-outline-variant bg-surface-container-low opacity-60 flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Envío con Yango · Punto de retiro</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-surface-container-high">Próximamente</span>
          </div>
        </section>

        {deliveryType === "en_mano" && (
          <div className="p-3 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            Elige un lugar público y de día. Nunca entregues el código de entrega antes de revisar el producto.
          </div>
        )}

        {/* Exact Breakdown (Fix Spec 2.3 & 2.4) */}
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2.5">
          <h2 className="font-display font-bold text-base mb-1">Resumen</h2>
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant">Producto</span>
            <span className="font-semibold">{formatBsExact(amounts.priceBob)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant">Comisión TUTI (0,5%)</span>
            <span className="font-semibold">{formatBsExact(amounts.buyerFeeBob)}</span>
          </div>
          {deliveryType === "envio" && (
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant">Envío del vendedor</span>
              <span className="font-semibold">{formatBsExact(amounts.shippingBob)}</span>
            </div>
          )}
          <div className="border-t border-outline-variant pt-2.5 flex justify-between items-baseline">
            <span className="font-bold text-base">Total a pagar</span>
            <span className="font-display text-2xl font-bold text-on-surface">
              {formatBsExact(amounts.buyerPaysBob)}
            </span>
          </div>
        </section>

        <div className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant flex items-center gap-2.5 text-xs text-tertiary font-semibold">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Tu dinero queda retenido en TUTI hasta que recibas el producto.
        </div>

        {error && <p className="text-xs font-semibold text-error">{error}</p>}

        <button
          type="button"
          disabled={submitting}
          onClick={handleCreateOrder}
          className="btn-primary w-full py-3.5 text-sm font-bold disabled:opacity-60"
        >
          {submitting ? "Generando QR..." : `Pagar ${formatBsExact(amounts.buyerPaysBob)} con QR`}
        </button>
      </div>
    </AppShell>
  );
}

export default function CheckoutPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = use(params);
  return (
    <Suspense fallback={<div className="p-8 text-sm">Cargando resumen...</div>}>
      <CheckoutContent productId={productId} />
    </Suspense>
  );
}
