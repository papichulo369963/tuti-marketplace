"use client";

import React, { useState } from "react";
import { Award, CheckCircle2, ShieldCheck, Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function NivelesConfianzaPage() {
  const [tab, setTab] = useState<"vendedor" | "comprador">("vendedor");

  return (
    <AppShell title="Niveles de confianza" backHref="/perfil" hideBottomNav>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex bg-surface-container rounded-full p-1 border border-outline-variant">
          <button
            type="button"
            onClick={() => setTab("vendedor")}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold ${
              tab === "vendedor" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
            }`}
          >
            Como vendedor
          </button>
          <button
            type="button"
            onClick={() => setTab("comprador")}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold ${
              tab === "comprador" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
            }`}
          >
            Como comprador
          </button>
        </div>

        {tab === "vendedor" ? (
          <>
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-tertiary-container text-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </span>
                <div>
                  <p className="text-xs text-on-surface-variant">Tu nivel actual</p>
                  <h2 className="font-display text-xl font-bold">Vendedor Confiable</h2>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Progreso hacia Vendedor Estrella</span>
                  <span>14 / 50 ventas</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-tertiary rounded-full" style={{ width: "28%" }} />
                </div>
                <p className="text-xs text-on-surface-variant mt-1.5">Te faltan 36 ventas para Estrella</p>
              </div>

              <ul className="space-y-1.5 text-xs pt-2 border-t border-outline-variant">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tertiary" /> Calificación 4,9 ★ (mínimo 4,7)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tertiary" /> 0% reclamos perdidos (máximo 2%)</li>
              </ul>
            </div>

            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant">
              {[
                { icon: <Award className="w-4 h-4" />, name: "Vendedor Nuevo", req: "Carnet (CI) verificado", ben: "Hasta 5 anuncios activos" },
                { icon: <ShieldCheck className="w-4 h-4 text-tertiary" />, name: "Vendedor Confiable", req: "10 ventas · 0 reclamos perdidos · 4,5 ★", ben: "Anuncios ilimitados, insignia, más alcance en Descubrir" },
                { icon: <Star className="w-4 h-4 text-secondary" />, name: "Vendedor Estrella", req: "50 ventas · menos de 2% reclamos", ben: "Insignia Estrella, prioridad en soporte y Catálogo" },
              ].map((t) => (
                <div key={t.name} className="p-4 space-y-1">
                  <p className="text-sm font-bold flex items-center gap-2">{t.icon} {t.name}</p>
                  <p className="text-xs text-on-surface-variant">Requisitos: {t.req}</p>
                  <p className="text-xs text-on-surface">Beneficios: {t.ben}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-tertiary-container text-white flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <p className="text-xs text-on-surface-variant">Tu nivel actual</p>
                <h2 className="font-display text-xl font-bold">Comprador Confiable</h2>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant">
              Completaste 8 compras sin reclamos abusivos. Tus ofertas tienen prioridad visible ante los vendedores.
            </p>
          </div>
        )}

        <p className="text-xs font-semibold text-center text-on-surface-variant">
          La comisión es 0,5% para todos los niveles.
        </p>
      </div>
    </AppShell>
  );
}
