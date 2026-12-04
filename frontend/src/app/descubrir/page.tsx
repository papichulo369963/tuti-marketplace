"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ConditionChip, TierBadge } from "@/components/StatusPill";
import { apiFetch, Product } from "@/lib/api";
import { formatBsCard, formatBsExact } from "@/lib/format";

const CHIPS = ["Para ti", "Celulares", "Audio", "Moda", "Hogar", "Deportes"];

export default function DescubrirPage() {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState("Para ti");
  const [index, setIndex] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const loadFeed = useCallback(async (cat: string) => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: Product[] }>(`/api/products/discover?category=${encodeURIComponent(cat)}`);
      setItems(res.items);
      setIndex(0);
      setPhotoIdx(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(activeCat);
  }, [activeCat, loadFeed]);

  const current = items[index];

  const goNext = useCallback(() => {
    setIndex((i) => (items.length ? Math.min(i + 1, items.length - 1) : 0));
    setPhotoIdx(0);
  }, [items.length]);

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(i - 1, 0));
    setPhotoIdx(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  const handleSave = async () => {
    if (!current) return;
    const res = await apiFetch<{ saved: boolean }>(`/api/products/${current.id}/toggle-save`, { method: "POST" });
    setItems((prev) => prev.map((p) => (p.id === current.id ? { ...p, saved: res.saved } : p)));
    setToast(res.saved ? "Guardado" : "Quitado de guardados");
    setTimeout(() => setToast(""), 2500);
  };

  const handleStartOffer = async () => {
    if (!current) return;
    const res = await apiFetch<{ thread: { id: string } }>("/api/threads/start", {
      method: "POST",
      body: JSON.stringify({ product_id: current.id }),
    });
    router.push(`/mensajes/${res.thread.id}?offer=1`);
  };

  return (
    <AppShell>
      {/* Category Chips */}
      <div className="flex items-center justify-between gap-2 mb-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-2">
          {CHIPS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActiveCat(c)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                activeCat === c
                  ? "bg-primary text-white"
                  : "bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <Link
          href="/catalogo"
          className="px-3.5 py-2 rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Catálogo
        </Link>
      </div>

      {loading ? (
        <div className="h-[540px] max-w-md mx-auto rounded-xl bg-surface-container animate-pulse" />
      ) : !current ? (
        <div className="max-w-md mx-auto p-8 rounded-xl bg-surface-container-lowest border border-outline-variant text-center">
          <p className="font-display font-bold text-lg mb-2">Ya viste todo por ahora</p>
          <p className="text-sm text-on-surface-variant mb-4">Explora todos los productos filtrando en el catálogo.</p>
          <Link href="/catalogo" className="btn-primary px-5 py-2.5 text-sm font-semibold inline-block">
            Ir al Catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-5xl mx-auto">
          {/* Vertical 9:16 Feed Card */}
          <div className="lg:col-span-6 flex items-center justify-center gap-3">
            <div className="relative w-full max-w-[390px] aspect-[9/14] sm:aspect-[9/15] rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant shadow-sm">
              {/* Photo Dots */}
              <div className="absolute top-3 left-3 right-3 z-20 flex gap-1.5">
                {current.images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Foto ${i + 1}`}
                    onClick={() => setPhotoIdx(i)}
                    className={`h-1 flex-1 rounded-full ${i === photoIdx ? "bg-primary" : "bg-black/20"}`}
                  />
                ))}
              </div>

              <Link href={`/producto/${current.id}`} className="block w-full h-full">
                <img
                  src={current.images[photoIdx] || current.images[0]}
                  alt={current.title}
                  className="w-full h-full object-cover"
                />
              </Link>

              {/* Right Action Rail */}
              <div className="absolute right-3 bottom-44 z-20 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  aria-label="Guardar"
                  className="w-11 h-11 rounded-full bg-white/95 border border-outline-variant flex flex-col items-center justify-center shadow"
                >
                  <Heart className={`w-4 h-4 ${current.saved ? "fill-primary text-primary" : "text-on-surface"}`} />
                  <span className="text-[11px] font-bold leading-none mt-0.5">{current.saves}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.origin + `/producto/${current.id}`);
                    setToast("Enlace copiado");
                    setTimeout(() => setToast(""), 2000);
                  }}
                  aria-label="Compartir"
                  className="w-11 h-11 rounded-full bg-white/95 border border-outline-variant flex items-center justify-center shadow"
                >
                  <Share2 className="w-4 h-4 text-on-surface" />
                </button>
                {current.seller && (
                  <Link
                    href={`/producto/${current.id}`}
                    aria-label={`Perfil de ${current.seller.name}`}
                    className="w-11 h-11 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow"
                  >
                    {current.seller.name.slice(0, 2).toUpperCase()}
                  </Link>
                )}
              </div>

              {/* Bottom Scrim Overlay */}
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-4 pt-14 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-display text-2xl font-bold">{formatBsCard(current.price_bob)}</span>
                  <ConditionChip condition={current.condition} />
                </div>
                <Link href={`/producto/${current.id}`} className="block font-semibold text-base line-clamp-1 mb-1 hover:underline">
                  {current.title}
                </Link>
                <div className="flex items-center gap-2 text-xs text-white/90 mb-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {current.zone} · {current.distance_km} km
                  </span>
                  <span>·</span>
                  <span>{current.seller?.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/checkout/${current.id}`}
                    className="btn-primary flex-1 py-2.5 text-center text-sm font-semibold"
                  >
                    Comprar · {formatBsCard(current.price_bob)}
                  </Link>
                  {current.accepts_offers && (
                    <button
                      type="button"
                      onClick={handleStartOffer}
                      className="px-4 py-2.5 rounded-full bg-white text-on-surface text-sm font-semibold"
                    >
                      Hacer oferta
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Up / Down Controls (Desktop & Tablet accessibility) */}
            <div className="hidden sm:flex flex-col gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={index === 0}
                aria-label="Producto anterior"
                className="w-11 h-11 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center disabled:opacity-40 hover:bg-surface-container"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <span className="text-xs font-mono text-center text-on-surface-variant">
                {index + 1}/{items.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={index >= items.length - 1}
                aria-label="Siguiente producto"
                className="w-11 h-11 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center disabled:opacity-40 hover:bg-surface-container"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Desktop Right Detail Summary Panel (Fix Spec 13.2) */}
          <aside className="hidden lg:block lg:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary">
                <ShieldCheck className="w-4 h-4" /> Pago protegido
              </span>
              <span className="text-xs text-on-surface-variant">{current.published_ago}</span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-on-surface">{current.title}</h2>
              <p className="font-display text-3xl font-bold text-on-surface mt-1">{formatBsCard(current.price_bob)}</p>
              <p className="text-xs text-on-surface-variant mt-1">
                Pagas {formatBsExact(current.buyer_total_en_mano_bob || current.price_bob)} (incluye 0,5% Comisión TUTI)
              </p>
            </div>

            <p className="text-sm text-on-surface-variant">{current.description}</p>

            {current.seller && (
              <div className="p-3.5 rounded-md bg-surface-container-low flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-on-surface">{current.seller.name}</p>
                  <p className="text-xs text-on-surface-variant">
                    {current.seller.rating} ★ · {current.seller.sales_count} ventas · {current.zone}
                  </p>
                </div>
                <TierBadge tier={current.seller.seller_tier} />
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2.5">
              <Link href={`/checkout/${current.id}`} className="btn-primary w-full py-3 text-center text-sm font-semibold">
                Comprar · {formatBsCard(current.price_bob)}
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                {current.accepts_offers && (
                  <button type="button" onClick={handleStartOffer} className="btn-outline py-2.5 text-sm font-semibold">
                    Hacer oferta
                  </button>
                )}
                <Link
                  href={`/producto/${current.id}`}
                  className="btn-outline py-2.5 text-sm font-semibold text-center inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> Ver detalle
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-inverse-surface text-inverse-on-surface text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </AppShell>
  );
}
