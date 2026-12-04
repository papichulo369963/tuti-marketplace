"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

const REASONS = [
  "No llegó",
  "No es lo descrito",
  "No funciona",
  "Llegó dañado",
  "Es otro producto",
];

export default function AbrirReclamoPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState("No funciona");
  const [description, setDescription] = useState("");
  const [resolution, setResolution] = useState("Devolver el producto y recibir mi dinero");
  const [createdClaimId, setCreatedClaimId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    try {
      const res = await apiFetch<{ claim: { id: string } }>("/api/claims", {
        method: "POST",
        body: JSON.stringify({
          order_id: decodeURIComponent(orderId),
          reason,
          description,
          requested_resolution: resolution,
        }),
      });
      setCreatedClaimId(res.claim.id);
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (createdClaimId) {
    return (
      <AppShell title="Reclamo enviado" backHref="/pedidos" hideBottomNav>
        <div className="max-w-md mx-auto bg-surface-container-lowest rounded-xl border border-outline-variant p-6 text-center space-y-4">
          <img
            src="/illustrations/reclamo-enviado.png"
            alt="Reclamo enviado"
            className="w-40 h-40 mx-auto object-contain mix-blend-multiply select-none pointer-events-none"
          />
          <h1 className="font-display text-2xl font-bold">Reclamo {createdClaimId} abierto</h1>
          <p className="text-sm text-on-surface-variant">
            El dinero queda congelado mientras revisamos. El vendedor tiene 24 h para responder y TUTI decide en máximo 72 h.
          </p>
          <Link href={`/reclamos/${createdClaimId}`} className="btn-primary block w-full py-3 text-sm font-bold">
            Ver reclamo
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={`Abrir reclamo · Paso ${step} de 3`} backHref="/pedidos" hideBottomNav>
      <div className="max-w-xl mx-auto bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-5">
        {step === 1 && (
          <>
            <h2 className="font-display text-lg font-bold">¿Qué pasó?</h2>
            <div className="space-y-2">
              {REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-3 p-3.5 rounded-md border cursor-pointer ${
                    reason === r ? "border-primary bg-surface-container-low" : "border-outline-variant"
                  }`}
                >
                  <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-primary" />
                  <span className="text-sm font-semibold">{r}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-on-surface-variant bg-surface-container p-3 rounded-md">
              Arrepentirse de un producto usado no es motivo de reclamo. Mientras revisamos, el pago queda congelado.
            </p>
            <button type="button" onClick={() => setStep(2)} className="btn-primary w-full py-3 text-sm font-bold">
              Siguiente
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-display text-lg font-bold">Evidencia y explicación</h2>
            <p className="text-xs text-on-surface-variant">
              Graba al abrir el paquete o toma fotos claras del problema (mínimo 20 caracteres en la explicación).
            </p>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explica qué pasó con detalle..."
              className="w-full p-3 rounded-md border border-outline-variant text-sm"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1 py-3 text-sm font-semibold">
                Atrás
              </button>
              <button
                type="button"
                disabled={description.trim().length < 20}
                onClick={() => setStep(3)}
                className="btn-primary flex-1 py-3 text-sm font-bold disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-display text-lg font-bold">Revisa y envía tu reclamo</h2>
            <div className="p-3.5 rounded-md bg-surface-container-low space-y-1 text-sm">
              <p><span className="font-bold">Motivo:</span> {reason}</p>
              <p><span className="font-bold">Descripción:</span> {description}</p>
            </div>
            <div className="space-y-2">
              {["Devolver el producto y recibir mi dinero", "Quedarme el producto con un descuento"].map((opt) => (
                <label key={opt} className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input type="radio" checked={resolution === opt} onChange={() => setResolution(opt)} className="accent-primary" />
                  {opt}
                </label>
              ))}
            </div>
            {error && <p className="text-xs font-semibold text-error">{error}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(2)} className="btn-outline flex-1 py-3 text-sm font-semibold">
                Atrás
              </button>
              <button type="button" onClick={handleSubmit} className="btn-primary flex-1 py-3 text-sm font-bold">
                Enviar reclamo
              </button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
