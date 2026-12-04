"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Link2, PackageCheck, PlusCircle, Tag, Wallet } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

export default function VenderHubPage() {
  const [wallet, setWallet] = useState<{ retenido_bob: number; transferido_mes_bob: number } | null>(null);
  const [liveLinkCopied, setLiveLinkCopied] = useState(false);

  useEffect(() => {
    apiFetch<{ retenido_bob: number; transferido_mes_bob: number }>("/api/wallet").then(setWallet).catch(() => {});
  }, []);

  return (
    <AppShell title="Vender">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-3">
          <h1 className="font-display text-2xl font-bold text-on-surface">Vende en TUTI</h1>
          <p className="text-sm text-on-surface-variant">
            El comprador paga por QR antes de recibir. Comisión fija de 0,5% al completar la entrega.
          </p>
          <Link
            href="/vender/publicar"
            className="btn-primary w-full py-3.5 text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-5 h-5" /> Publicar anuncio
          </Link>
        </div>

        {wallet && (
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-secondary-container text-on-secondary-container">
              <p className="text-xs font-bold">Retenido</p>
              <p className="font-display text-xl font-bold mt-1">{formatBsExact(wallet.retenido_bob)}</p>
            </div>
            <div className="p-4 rounded-xl bg-tertiary-container text-white">
              <p className="text-xs font-bold">Transferido este mes</p>
              <p className="font-display text-xl font-bold mt-1">{formatBsExact(wallet.transferido_mes_bob)}</p>
            </div>
          </div>
        )}

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
          <Link href="/pedidos" className="flex items-center justify-between p-4 hover:bg-surface-container-low">
            <span className="flex items-center gap-3 text-sm font-semibold">
              <PackageCheck className="w-5 h-5 text-primary" /> Mis ventas
            </span>
            <ChevronRight className="w-4 h-4 text-on-surface-variant" />
          </Link>

          <Link href="/catalogo?q=@alex" className="flex items-center justify-between p-4 hover:bg-surface-container-low">
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Tag className="w-5 h-5 text-primary" /> Mis anuncios
            </span>
            <ChevronRight className="w-4 h-4 text-on-surface-variant" />
          </Link>

          <Link href="/billetera" className="flex items-center justify-between p-4 hover:bg-surface-container-low">
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Wallet className="w-5 h-5 text-tertiary" /> Mi billetera
            </span>
            <ChevronRight className="w-4 h-4 text-on-surface-variant" />
          </Link>
        </div>

        {/* Link de pago para lives (Fix Spec 7.1) */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <Link2 className="w-4 h-4 text-primary" /> Link de pago para lives
            </h2>
            <span className="text-xs text-on-surface-variant">Vigencia 3 h</span>
          </div>
          <p className="text-xs text-on-surface-variant">
            Comparte un enlace directo para que te paguen con Pago protegido durante cualquier transmisión en vivo.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 rounded-md bg-surface-container font-mono text-xs truncate">
              tuti.bo/p/alex-190
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText("https://tuti.bo/p/alex-190");
                setLiveLinkCopied(true);
                setTimeout(() => setLiveLinkCopied(false), 2000);
              }}
              className="btn-outline px-4 py-2 text-xs font-semibold"
            >
              {liveLinkCopied ? "Copiado" : "Copiar"}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
