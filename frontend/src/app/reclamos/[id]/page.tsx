"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { OrderStatePill } from "@/components/StatusPill";
import { apiFetch } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

interface Claim {
  id: string;
  order_id: string;
  product_title: string;
  reason: string;
  description: string;
  amount_frozen_bob: number;
  status: string;
  seller_deadline: string;
  tuti_deadline: string;
  buyer_evidence: string[];
  seller_evidence: string[];
  decision: string | null;
  decision_explanation: string | null;
  appealed: boolean;
  messages: Array<{ sender: string; text: string; at: string }>;
}

export default function DetalleReclamoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [claim, setClaim] = useState<Claim | null>(null);
  const [appealText, setAppealText] = useState("");
  const [appealOpen, setAppealOpen] = useState(false);

  const load = useCallback(async () => {
    const res = await apiFetch<{ claim: Claim }>(`/api/claims/${encodeURIComponent(id)}`);
    setClaim(res.claim);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim) return;
    await apiFetch(`/api/claims/${claim.id}/appeal`, {
      method: "POST",
      body: JSON.stringify({ reason: appealText }),
    });
    setAppealOpen(false);
    await load();
  };

  return (
    <AppShell title={`Reclamo ${id}`} backHref="/pedidos" hideBottomNav>
      {!claim ? (
        <div className="h-72 rounded-xl bg-surface-container animate-pulse max-w-2xl mx-auto" />
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between">
              <OrderStatePill state={claim.status === "En revisión" ? "En reclamo" : claim.status} />
              <span className="font-mono text-xs font-bold text-on-surface-variant">{claim.order_id}</span>
            </div>
            <h1 className="font-display text-lg font-bold">{claim.product_title}</h1>
            <p className="text-sm text-on-surface-variant">
              Motivo: <strong className="text-on-surface">{claim.reason}</strong> · Monto congelado:{" "}
              <strong className="text-on-surface">{formatBsExact(claim.amount_frozen_bob)}</strong>
            </p>
            <p className="text-xs text-primary font-semibold">{claim.tuti_deadline}</p>
          </div>

          {claim.decision && (
            <div className="bg-tertiary-container text-white rounded-xl p-4 space-y-1">
              <p className="text-xs font-bold uppercase">Decisión de TUTI: {claim.decision}</p>
              <p className="text-sm">{claim.decision_explanation}</p>
              {!claim.appealed && (
                <button
                  type="button"
                  onClick={() => setAppealOpen(true)}
                  className="mt-2 px-4 py-1.5 rounded-full bg-white text-tertiary text-xs font-bold"
                >
                  Apelar decisión (24 h)
                </button>
              )}
            </div>
          )}

          {/* Side-by-side evidence */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
              <h2 className="text-xs font-bold text-on-surface">Evidencia del comprador</h2>
              <div className="flex gap-2">
                {claim.buyer_evidence.map((img, i) => (
                  <img key={i} src={img} alt="Evidencia comprador" className="w-16 h-16 rounded object-cover border border-outline-variant" />
                ))}
              </div>
              <p className="text-xs text-on-surface-variant">{claim.description}</p>
            </div>
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
              <h2 className="text-xs font-bold text-on-surface">Evidencia del vendedor</h2>
              <div className="flex gap-2">
                {claim.seller_evidence.map((img, i) => (
                  <img key={i} src={img} alt="Evidencia vendedor" className="w-16 h-16 rounded object-cover border border-outline-variant" />
                ))}
              </div>
              <p className="text-xs text-on-surface-variant">{claim.seller_deadline}</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2.5">
            <h2 className="text-xs font-bold text-on-surface">Hilo del reclamo</h2>
            {claim.messages.map((m, i) => (
              <div key={i} className="p-2.5 rounded-md bg-surface-container-low text-xs">
                <span className="font-bold">{m.sender}</span> <span className="text-on-surface-variant">· {m.at}</span>
                <p className="mt-1 text-on-surface">{m.text}</p>
              </div>
            ))}
          </div>

          {appealOpen && (
            <form onSubmit={handleAppeal} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3">
              <h3 className="font-display font-bold text-sm">Apelar decisión</h3>
              <textarea
                required
                minLength={10}
                rows={3}
                value={appealText}
                onChange={(e) => setAppealText(e.target.value)}
                placeholder="Explica por qué solicitas una segunda revisión..."
                className="w-full p-3 rounded-md border border-outline-variant text-sm"
              />
              <button type="submit" className="btn-primary w-full py-2.5 text-sm font-bold">
                Enviar apelación
              </button>
            </form>
          )}
        </div>
      )}
    </AppShell>
  );
}
