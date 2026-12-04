"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { calcAmounts, formatBsExact } from "@/lib/format";

const CATEGORIES = ["Celulares", "Audio", "Computación", "Hogar", "Moda", "Calzado", "Belleza", "Deportes"];
const ZONES = ["Equipetrol", "Sirari", "Urbari", "Casco Viejo", "Las Palmas", "Plan 3000", "Hamacas", "Norte"];

export default function PublicarAnuncioPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Audio");
  const [condition, setCondition] = useState("Usado · como nuevo");
  const [price, setPrice] = useState("280");
  const [zone, setZone] = useState("Equipetrol");
  const [enMano, setEnMano] = useState(true);
  const [envio, setEnvio] = useState(false);
  const [shippingCost, setShippingCost] = useState("15");
  const [acceptsOffers, setAcceptsOffers] = useState(true);
  const [description, setDescription] = useState("");
  const [defectNote, setDefectNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const priceNum = Number(price) || 0;
  const calc = calcAmounts(priceNum, 0);
  const needsDefect = condition !== "Nuevo";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ product: { id: string } }>("/api/products", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          condition,
          price_bob: priceNum,
          zone,
          delivery_en_mano: enMano,
          delivery_envio: envio,
          shipping_bob: envio ? Number(shippingCost) || 0 : 0,
          accepts_offers: acceptsOffers,
          description,
          defects: needsDefect && defectNote.trim() ? [{ note: defectNote.trim(), image: "/products/p1-defecto.svg" }] : [],
        }),
      });
      router.push(`/producto/${res.product.id}`);
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Publicar anuncio" backHref="/vender" hideBottomNav>
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-5">
        {/* Camera note per Rule 9 */}
        <div className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-bold">Fotos reales desde la cámara de la app</p>
            <p className="text-xs text-on-surface-variant">
              Mínimo 3 fotos, máximo 8. La primera será la portada en Descubrir y Catálogo.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">Título del producto</label>
          <input
            type="text"
            required
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Audífonos JBL Tune 510BT"
            className="w-full h-11 px-3.5 rounded-md border border-outline-variant text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-md border border-outline-variant text-sm bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Estado</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full h-11 px-3 rounded-md border border-outline-variant text-sm bg-white"
            >
              <option value="Nuevo">Nuevo</option>
              <option value="Usado · como nuevo">Usado · como nuevo</option>
              <option value="Usado · buen estado">Usado · buen estado</option>
              <option value="Para repuesto">Para repuesto</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Precio en Bs (Bs 20 a Bs 500)</label>
            <input
              type="number"
              required
              min={20}
              max={500}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-outline-variant font-display font-bold text-lg"
            />
            <p className="text-xs font-semibold text-tertiary mt-1">
              Recibirás {formatBsExact(calc.sellerGetsBob)} (precio − 0,5%)
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Zona en Santa Cruz</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full h-11 px-3 rounded-md border border-outline-variant text-sm bg-white"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
        </div>

        {needsDefect && (
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Defectos o desgaste declarado (obligatorio en usados)
            </label>
            <input
              type="text"
              required={needsDefect}
              value={defectNote}
              onChange={(e) => setDefectNote(e.target.value)}
              placeholder="Ej. Leve rayón en el borde izquierdo"
              className="w-full h-11 px-3.5 rounded-md border border-outline-variant text-sm"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">Descripción</label>
          <textarea
            required
            minLength={10}
            maxLength={1000}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cuenta detalles útiles del producto (sin teléfonos ni enlaces)."
            className="w-full p-3 rounded-md border border-outline-variant text-sm"
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <p className="text-xs font-semibold text-on-surface-variant">Formas de entrega</p>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input type="checkbox" checked={enMano} onChange={(e) => setEnMano(e.target.checked)} className="w-4 h-4 accent-primary" />
            Entrega en mano (Bs 0)
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input type="checkbox" checked={envio} onChange={(e) => setEnvio(e.target.checked)} className="w-4 h-4 accent-primary" />
            Envío por mi cuenta
          </label>
          {envio && (
            <div className="pl-6">
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Costo fijo de envío (Bs)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                className="w-36 h-10 px-3 rounded-md border border-outline-variant text-sm"
              />
            </div>
          )}
        </div>

        <label className="flex items-center justify-between gap-2 p-3 rounded-md bg-surface-container-low cursor-pointer">
          <div>
            <p className="text-sm font-bold">Acepto ofertas</p>
            <p className="text-xs text-on-surface-variant">Permite regateo estructurado en el chat (mínimo 50%).</p>
          </div>
          <input
            type="checkbox"
            checked={acceptsOffers}
            onChange={(e) => setAcceptsOffers(e.target.checked)}
            className="w-5 h-5 accent-primary"
          />
        </label>

        {error && <p className="text-xs font-semibold text-error">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-sm font-bold">
          {submitting ? "Publicando..." : "Publicar anuncio"}
        </button>
      </form>
    </AppShell>
  );
}
