"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  ChevronRight,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PagoProtegidoSheet } from "@/components/PagoProtegidoSheet";
import { ProductCard } from "@/components/ProductCard";
import { ConditionChip, TierBadge } from "@/components/StatusPill";
import { apiFetch, Product } from "@/lib/api";
import { formatBsCard, formatBsExact } from "@/lib/format";

export default function ProductoDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Parece una estafa");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ product: Product; similar_items: Product[] }>(`/api/products/${id}`)
      .then((d) => {
        setProduct(d.product);
        setSimilar(d.similar_items);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleSave = async () => {
    if (!product) return;
    const res = await apiFetch<{ saved: boolean }>(`/api/products/${product.id}/toggle-save`, { method: "POST" });
    setProduct({ ...product, saved: res.saved });
    setToast(res.saved ? "Guardado" : "Quitado de guardados");
    setTimeout(() => setToast(""), 2000);
  };

  const handleChat = async (withOffer = false) => {
    if (!product) return;
    const res = await apiFetch<{ thread: { id: string } }>("/api/threads/start", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id }),
    });
    router.push(`/mensajes/${res.thread.id}${withOffer ? "?offer=1" : ""}`);
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    await apiFetch(`/api/products/${product.id}/report?reason=${encodeURIComponent(reportReason)}`, { method: "POST" });
    setReportOpen(false);
    setToast("Gracias. Lo revisaremos.");
    setTimeout(() => setToast(""), 2500);
  };

  return (
    <AppShell
      title={product?.title || "Detalle"}
      hideBottomNav
      rightAction={
        product && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label="Guardar"
              className="w-11 h-11 rounded-full flex items-center justify-center"
            >
              <Heart className={`w-5 h-5 ${product.saved ? "fill-primary text-primary" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setToast("Enlace copiado");
                setTimeout(() => setToast(""), 2000);
              }}
              aria-label="Compartir"
              className="w-11 h-11 rounded-full flex items-center justify-center"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        )
      }
    >
      {loading ? (
        <div className="h-96 rounded-xl bg-surface-container animate-pulse" />
      ) : !product ? (
        <div className="p-8 bg-surface-container-lowest rounded-md border border-outline-variant text-center">
          <p className="font-bold">Producto no encontrado</p>
        </div>
      ) : (
        <div className="pb-24 md:pb-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Gallery Left */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-square bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
                <img
                  src={product.images[photoIdx] || product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-semibold">
                  <Camera className="w-3.5 h-3.5" /> Foto real tomada en la app
                </span>
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs font-mono">
                  {photoIdx + 1} / {product.images.length}
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPhotoIdx(i)}
                    className={`w-16 h-16 rounded-md overflow-hidden border-2 shrink-0 ${
                      photoIdx === i ? "border-primary" : "border-outline-variant"
                    }`}
                  >
                    <img src={img} alt={`${product.title} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Buy Box Right */}
            <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <ConditionChip condition={product.condition} />
                  <span className="text-xs text-on-surface-variant">
                    Publicado {product.published_ago} · {product.zone} · {product.distance_km} km
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold text-on-surface">{product.title}</h1>
                <p className="font-display text-3xl font-bold text-on-surface mt-2">
                  {formatBsCard(product.price_bob)}
                </p>
                <p className="text-xs font-semibold text-tertiary mt-1">
                  Pagas {formatBsExact(product.buyer_total_en_mano_bob || product.price_bob)} (incluye 0,5%)
                </p>
              </div>

              {/* Pago protegido row */}
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="w-full p-3 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-between text-left hover:bg-surface-container"
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-tertiary">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Pago protegido · Tu dinero queda retenido hasta recibir
                </span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
              </button>

              {/* Delivery options */}
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold text-on-surface">Entrega disponible</p>
                {product.delivery_en_mano && (
                  <p className="text-xs text-on-surface-variant flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> En mano · Bs 0 ({product.zone})
                  </p>
                )}
                {product.delivery_envio && (
                  <p className="text-xs text-on-surface-variant flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-primary" /> Envío del vendedor · {formatBsCard(product.shipping_bob)}
                  </p>
                )}
              </div>

              {/* Desktop CTAs (max 1 primary + 1 secondary) */}
              {product.status === "Vendido" ? (
                <div className="p-3 rounded-md bg-surface-container text-center text-sm font-semibold text-on-surface-variant">
                  Este producto ya fue vendido
                </div>
              ) : product.status === "Reservado" ? (
                <div className="p-3 rounded-md bg-secondary-container text-on-secondary-container text-center text-sm font-semibold">
                  Reservado · Otra persona está completando el pago
                </div>
              ) : (
                <div className="hidden md:flex flex-col gap-2.5 pt-2">
                  <Link
                    href={`/checkout/${product.id}`}
                    className="btn-primary w-full py-3 text-center text-sm font-semibold"
                  >
                    Comprar
                  </Link>
                  {product.accepts_offers && (
                    <button
                      type="button"
                      onClick={() => handleChat(true)}
                      className="btn-outline w-full py-2.5 text-sm font-semibold"
                    >
                      Hacer oferta
                    </button>
                  )}
                </div>
              )}

              {/* Seller card */}
              {product.seller && (
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-on-surface">{product.seller.name}</p>
                      <TierBadge tier={product.seller.seller_tier} />
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {product.seller.rating} ★ · {product.seller.sales_count} ventas · Responde en {product.seller.response_time}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChat(false)}
                    aria-label="Chatear con vendedor"
                    className="w-11 h-11 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 text-primary" />
                  </button>
                </div>
              )}

              {/* Defects declared */}
              <div className="pt-3 border-t border-outline-variant space-y-2">
                <p className="text-xs font-bold text-on-surface">Estado y defectos declarados</p>
                {product.defects.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">El vendedor declara que no tiene defectos.</p>
                ) : (
                  <div className="space-y-2">
                    {product.defects.map((d, i) => (
                      <div key={i} className="flex items-center gap-2.5 p-2 rounded-md bg-surface-container-low">
                        <img src={d.image} alt={d.note} className="w-12 h-12 rounded object-cover shrink-0" />
                        <p className="text-xs text-on-surface">{d.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-outline-variant">
                <p className="text-xs font-bold text-on-surface mb-1">Descripción</p>
                <p className="text-sm text-on-surface-variant">{product.description}</p>
              </div>

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="text-xs font-semibold text-on-surface-variant hover:text-error inline-flex items-center gap-1 pt-2"
              >
                <Flag className="w-3.5 h-3.5" /> Reportar publicación
              </button>
            </div>
          </div>

          {similar.length > 0 && (
            <section>
              <h2 className="font-display text-lg font-bold mb-3">Productos parecidos</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {similar.map((s) => (
                  <ProductCard key={s.id} product={s} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Mobile Sticky Bottom Bar (Fix Spec 10 · 3) */}
      {product && product.status === "Activo" && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest border-t border-outline-variant px-4 py-3 flex items-center gap-2.5">
          {product.accepts_offers && (
            <button
              type="button"
              onClick={() => handleChat(true)}
              className="btn-outline flex-1 py-3 text-sm font-semibold"
            >
              Hacer oferta
            </button>
          )}
          <Link
            href={`/checkout/${product.id}`}
            className="btn-primary flex-1 py-3 text-center text-sm font-semibold"
          >
            Comprar
          </Link>
        </div>
      )}

      <PagoProtegidoSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />

      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleReport} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 w-full max-w-md space-y-3">
            <h2 className="font-display font-bold text-lg">¿Qué pasa con esta publicación?</h2>
            {["Parece una estafa", "Producto prohibido", "Fotos que no son reales", "Precio engañoso", "Otro"].map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  checked={reportReason === r}
                  onChange={() => setReportReason(r)}
                  className="accent-primary"
                />
                {r}
              </label>
            ))}
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setReportOpen(false)} className="btn-outline flex-1 py-2.5 text-sm font-semibold">
                Cancelar
              </button>
              <button type="submit" className="btn-primary flex-1 py-2.5 text-sm font-semibold">
                Enviar reporte
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-inverse-surface text-inverse-on-surface text-xs font-semibold">
          {toast}
        </div>
      )}
    </AppShell>
  );
}
