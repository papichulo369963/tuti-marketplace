"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, BarChart3, CheckCircle2, Eye, LayoutDashboard, Package, ShieldAlert, UserCheck } from "lucide-react";
import { OrderStatePill } from "@/components/StatusPill";
import { TutiLogo } from "@/components/TutiLogo";
import { apiFetch, Order } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

type Section = "resumen" | "pedidos" | "reclamos" | "verificaciones" | "demanda";

export default function AdminPanelPage() {
  const [section, setSection] = useState<Section>("resumen");
  const [overview, setOverview] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [demand, setDemand] = useState<any[]>([]);
  const [revealedCi, setRevealedCi] = useState<Record<string, string>>({});

  const [resolvingClaim, setResolvingClaim] = useState<any | null>(null);
  const [decision, setDecision] = useState<"Liberar" | "Devolver" | "Reembolso parcial">("Devolver");
  const [explanation, setExplanation] = useState("");

  const loadAll = useCallback(async () => {
    const [ov, ords, cls, vers, dem] = await Promise.all([
      apiFetch("/api/admin/overview"),
      apiFetch<{ orders: Order[] }>("/api/admin/orders"),
      apiFetch<{ claims: any[] }>("/api/admin/claims"),
      apiFetch<{ verifications: any[] }>("/api/admin/verifications"),
      apiFetch<{ demand: any[] }>("/api/admin/demand"),
    ]);
    setOverview(ov);
    setOrders(ords.orders);
    setClaims(cls.claims);
    setVerifications(vers.verifications);
    setDemand(dem.demand);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRevealCi = async (verId: string) => {
    const res = await apiFetch<{ ci_full: string }>(`/api/admin/verifications/${verId}/reveal-ci`, { method: "POST" });
    setRevealedCi((prev) => ({ ...prev, [verId]: res.ci_full }));
    await loadAll();
  };

  const handleVerDecision = async (verId: string, dec: "Aprobado" | "Rechazado") => {
    await apiFetch(`/api/admin/verifications/${verId}/decide`, {
      method: "POST",
      body: JSON.stringify({ decision: dec, reason: dec === "Aprobado" ? "Titular y documento válidos" : "Foto ilegible" }),
    });
    await loadAll();
  };

  const handleResolveClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingClaim) return;
    await apiFetch(`/api/admin/claims/${resolvingClaim.id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ decision, explanation }),
    });
    setResolvingClaim(null);
    setExplanation("");
    await loadAll();
  };

  const navItems: Array<{ id: Section; label: string; icon: React.ReactNode }> = [
    { id: "resumen", label: "Resumen", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "pedidos", label: "Pedidos", icon: <Package className="w-4 h-4" /> },
    { id: "reclamos", label: "Reclamos", icon: <ShieldAlert className="w-4 h-4" /> },
    { id: "verificaciones", label: "Verificaciones", icon: <UserCheck className="w-4 h-4" /> },
    { id: "demanda", label: "Demanda", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex bg-surface-container-low">
      {/* Left Fixed Sidebar (Desktop Panel per Fix Spec 12) */}
      <aside className="w-64 bg-surface-container-lowest border-r border-outline-variant p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div>
            <TutiLogo />
            <p className="text-xs font-bold text-primary mt-2 uppercase tracking-wide">Panel interno · Equipo TUTI</p>
          </div>
          <nav className="space-y-1">
            {navItems.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSection(n.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm font-semibold text-left ${
                  section === n.id ? "bg-primary text-white" : "text-on-surface hover:bg-surface-container"
                }`}
              >
                {n.icon} {n.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="text-xs text-on-surface-variant border-t border-outline-variant pt-3">
          Sesión interna · Operaciones
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-6xl space-y-6 overflow-x-auto">
        {section === "resumen" && overview && (
          <>
            <h1 className="font-display text-2xl font-bold">Resumen operativo</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="p-4 rounded-xl bg-secondary-container text-on-secondary-container">
                <p className="text-xs font-bold">Retenido total</p>
                <p className="font-display text-xl font-bold mt-1">{formatBsExact(overview.retenido_total_bob)}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant">
                <p className="text-xs text-on-surface-variant font-bold">Pedidos totales</p>
                <p className="font-display text-xl font-bold mt-1">{overview.orders_total}</p>
              </div>
              <div className="p-4 rounded-xl bg-error-container text-on-error-container">
                <p className="text-xs font-bold">Reclamos abiertos</p>
                <p className="font-display text-xl font-bold mt-1">{overview.claims_open}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant">
                <p className="text-xs text-on-surface-variant font-bold">Verificaciones pendientes</p>
                <p className="font-display text-xl font-bold mt-1">{overview.verifications_pending}</p>
              </div>
              <div className="p-4 rounded-xl bg-tertiary-container text-white">
                <p className="text-xs font-bold">Comisión del mes</p>
                <p className="font-display text-xl font-bold mt-1">{formatBsExact(overview.comision_mes_bob)}</p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
              <h2 className="font-display font-bold text-base">Registro de actividad (inmutable)</h2>
              <div className="divide-y divide-outline-variant text-xs">
                {overview.audit_log.map((l: any) => (
                  <div key={l.id} className="py-2 flex items-center justify-between gap-4">
                    <div>
                      <strong className="text-on-surface">{l.actor}</strong> · {l.action} ({l.target}) · {l.detail}
                    </div>
                    <span className="text-on-surface-variant shrink-0">{l.at}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {section === "pedidos" && (
          <>
            <h1 className="font-display text-2xl font-bold">Pedidos</h1>
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container text-on-surface-variant uppercase">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Producto</th>
                    <th className="p-3">Comprador</th>
                    <th className="p-3">Vendedor</th>
                    <th className="p-3">Acordado</th>
                    <th className="p-3">Oferta</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-3 font-mono font-bold">{o.id}</td>
                      <td className="p-3 font-semibold">{o.product_title}</td>
                      <td className="p-3">{o.buyer_handle}</td>
                      <td className="p-3">{o.seller_handle}</td>
                      <td className="p-3 font-bold">{formatBsExact(o.agreed_price_bob)}</td>
                      <td className="p-3">{o.from_offer ? "Sí" : "No"}</td>
                      <td className="p-3"><OrderStatePill state={o.state} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === "reclamos" && (
          <>
            <h1 className="font-display text-2xl font-bold">Reclamos</h1>
            <div className="space-y-4">
              {claims.map((c) => (
                <div key={c.id} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-on-surface-variant">{c.id} · {c.order_id}</span>
                      <h2 className="font-display text-lg font-bold">{c.product_title} · {c.reason}</h2>
                    </div>
                    <OrderStatePill state={c.status === "En revisión" ? "En reclamo" : c.status} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-md bg-surface-container-low">
                      <p className="font-bold mb-1">Comprador ({c.buyer_handle})</p>
                      <p>{c.description}</p>
                    </div>
                    <div className="p-3 rounded-md bg-surface-container-low">
                      <p className="font-bold mb-1">Vendedor ({c.seller_handle})</p>
                      <p>{c.seller_response || "Pendiente de respuesta"}</p>
                    </div>
                  </div>
                  {c.status !== "Resuelto" ? (
                    <button
                      type="button"
                      onClick={() => setResolvingClaim(c)}
                      className="btn-primary px-5 py-2 text-xs font-bold"
                    >
                      Resolver reclamo
                    </button>
                  ) : (
                    <p className="text-xs font-semibold text-tertiary">
                      Resuelto ({c.decision}): {c.decision_explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {section === "verificaciones" && (
          <>
            <h1 className="font-display text-2xl font-bold">Verificaciones de Carnet (CI)</h1>
            <div className="space-y-3">
              {verifications.map((v) => (
                <div key={v.id} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <p className="text-sm font-bold">{v.name} ({v.user_handle})</p>
                    <p className="flex items-center gap-2">
                      Carnet: <span className="font-mono font-bold">{revealedCi[v.id] || v.ci_masked}</span>
                      {!revealedCi[v.id] && (
                        <button
                          type="button"
                          onClick={() => handleRevealCi(v.id)}
                          className="text-primary font-semibold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Revelar (auditado)
                        </button>
                      )}
                    </p>
                    <p>Cuenta: {v.bank_account} · Titular coincide: {v.holder_match ? "Sí" : "No"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <OrderStatePill state={v.status === "Aprobado" ? "Verificado" : v.status} />
                    {v.status === "Pendiente" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleVerDecision(v.id, "Aprobado")}
                          className="btn-tertiary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerDecision(v.id, "Rechazado")}
                          className="btn-outline px-3.5 py-2 text-xs font-semibold text-error inline-flex items-center gap-1"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" /> Rechazar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {section === "demanda" && (
          <>
            <h1 className="font-display text-2xl font-bold">Datos de demanda</h1>
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container text-on-surface-variant uppercase">
                  <tr>
                    <th className="p-3">Término</th>
                    <th className="p-3">Búsquedas 7 d</th>
                    <th className="p-3">Anuncios activos</th>
                    <th className="p-3">Precio medio</th>
                    <th className="p-3">Tendencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {demand.map((d) => (
                    <tr key={d.term}>
                      <td className="p-3 font-bold">{d.term}</td>
                      <td className="p-3">{d.searches_7d}</td>
                      <td className="p-3">{d.active_listings}</td>
                      <td className="p-3">{d.avg_price_bob ? `Bs ${d.avg_price_bob}` : "-"}</td>
                      <td className="p-3 font-semibold text-tertiary">{d.trend}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* Claim Resolution Modal */}
      {resolvingClaim && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleResolveClaim} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 w-full max-w-md space-y-4">
            <h2 className="font-display font-bold text-lg">Resolver {resolvingClaim.id}</h2>
            <div className="space-y-2">
              {(["Liberar", "Devolver", "Reembolso parcial"] as const).map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" checked={decision === opt} onChange={() => setDecision(opt)} className="accent-primary" />
                  {opt}
                </label>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Explicación que verán ambas partes (obligatoria)
              </label>
              <textarea
                required
                minLength={10}
                rows={3}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full p-3 rounded-md border border-outline-variant text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setResolvingClaim(null)} className="btn-outline flex-1 py-2.5 text-sm font-semibold">
                Cancelar
              </button>
              <button type="submit" className="btn-tertiary flex-1 py-2.5 text-sm font-bold">
                Confirmar decisión
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
