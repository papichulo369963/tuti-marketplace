"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OrderStatePill } from "@/components/StatusPill";
import { apiFetch } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

interface Movement {
  order_id: string;
  product_title: string;
  agreed_price_bob: number;
  seller_fee_bob: number;
  shipping_bob: number;
  net_bob: number;
  state: string;
  date: string;
  transfer_id?: string;
}

interface WalletResponse {
  retenido_bob: number;
  en_reclamo_bob: number;
  transferido_mes_bob: number;
  bank_account: { bank: string; account_masked: string; holder: string; verified: boolean };
  movements: Movement[];
}

export default function BilleteraPage() {
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [filter, setFilter] = useState("Todo");
  const [selected, setSelected] = useState<Movement | null>(null);

  useEffect(() => {
    apiFetch<WalletResponse>("/api/wallet").then(setWallet);
  }, []);

  const filtered = wallet?.movements.filter((m) => filter === "Todo" || m.state === filter) || [];

  return (
    <AppShell title="Mi billetera" backHref="/perfil" hideBottomNav>
      {!wallet ? (
        <div className="h-72 rounded-xl bg-surface-container animate-pulse max-w-3xl mx-auto" />
      ) : (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* 3 Balance Cards (Fix Spec 2.5 & 10 · 8.2) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-secondary-container text-on-secondary-container">
              <p className="text-xs font-bold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Retenido
              </p>
              <p className="font-display text-2xl font-bold mt-1">{formatBsExact(wallet.retenido_bob)}</p>
            </div>
            <div className="p-4 rounded-xl bg-error-container text-on-error-container">
              <p className="text-xs font-bold">En reclamo</p>
              <p className="font-display text-2xl font-bold mt-1">{formatBsExact(wallet.en_reclamo_bob)}</p>
            </div>
            <div className="p-4 rounded-xl bg-tertiary-container text-white">
              <p className="text-xs font-bold">Transferido diciembre</p>
              <p className="font-display text-2xl font-bold mt-1">{formatBsExact(wallet.transferido_mes_bob)}</p>
            </div>
          </div>

          {/* Bank Account Row (Automatic payout, NO manual Retirar button) */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="w-4 h-4 text-tertiary" />
                {wallet.bank_account.bank} {wallet.bank_account.account_masked} · Verificada
              </div>
              <Link href="/ajustes" className="text-xs font-semibold text-primary">
                Cambiar
              </Link>
            </div>
            <p className="text-xs text-on-surface-variant">
              Transferimos automáticamente a tu cuenta cuando se libera el pago.
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["Todo", "Retenido", "Transferido", "En reclamo"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  filter === f
                    ? "bg-primary text-white"
                    : "bg-surface-container-lowest border border-outline-variant text-on-surface"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Movements List */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
            {filtered.map((m) => (
              <button
                key={m.order_id}
                type="button"
                onClick={() => setSelected(m)}
                className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-surface-container-low"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">{m.product_title}</p>
                  <p className="text-xs text-on-surface-variant">
                    <span className="font-mono">{m.order_id}</span> · {m.date}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-display font-bold text-base text-on-surface">
                    {formatBsExact(m.net_bob)}
                  </span>
                  <OrderStatePill state={m.state} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Movement Receipt Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-container-lowest w-full sm:max-w-md rounded-t-xl sm:rounded-xl border border-outline-variant p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Detalle de movimiento</h2>
              <OrderStatePill state={selected.state} />
            </div>
            <p className="font-display text-3xl font-bold">{formatBsExact(selected.net_bob)}</p>
            <div className="space-y-1.5 text-sm border-t border-outline-variant pt-3">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Pedido</span>
                <span className="font-mono font-bold">{selected.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Precio acordado</span>
                <span>{formatBsExact(selected.agreed_price_bob)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Comisión TUTI (0,5%)</span>
                <span>-{formatBsExact(selected.seller_fee_bob)}</span>
              </div>
              {selected.shipping_bob > 0 && (
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Envío del vendedor</span>
                  <span>+{formatBsExact(selected.shipping_bob)}</span>
                </div>
              )}
              {selected.transfer_id && (
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-on-surface-variant">Comprobante</span>
                  <span className="font-mono">{selected.transfer_id}</span>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setSelected(null)} className="btn-primary w-full py-2.5 text-sm font-semibold">
              Cerrar
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
