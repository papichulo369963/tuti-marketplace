"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  Bookmark,
  ChevronRight,
  HelpCircle,
  Lock,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TierBadge } from "@/components/StatusPill";
import { apiFetch } from "@/lib/api";
import { formatBsExact } from "@/lib/format";

interface MeResponse {
  user: {
    name: string;
    handle: string;
    zone: string;
    city: string;
    verified: boolean;
    seller_tier: string;
    buyer_tier: string;
    rating: number;
    sales_count: number;
    purchases_count: number;
    lost_claims: number;
    bank_account: { bank: string; account_masked: string };
  };
  wallet_summary: {
    retenido_bob: number;
    en_reclamo_bob: number;
    transferido_mes_bob: number;
  };
}

export default function PerfilPage() {
  const [data, setData] = useState<MeResponse | null>(null);

  useEffect(() => {
    apiFetch<MeResponse>("/api/auth/me").then(setData);
  }, []);

  if (!data) {
    return (
      <AppShell title="Perfil">
        <div className="h-72 rounded-xl bg-surface-container animate-pulse max-w-3xl mx-auto" />
      </AppShell>
    );
  }

  const { user, wallet_summary } = data;

  return (
    <AppShell title="Perfil">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left Column: Header + Wallet */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-primary text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                AR
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-xl font-bold text-on-surface truncate">{user.name}</h1>
                <p className="text-xs text-on-surface-variant">{user.handle} · {user.zone}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {user.verified && (
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-tertiary-container text-white">
                  <ShieldCheck className="w-3 h-3" /> Verificado
                </span>
              )}
              <TierBadge tier={user.seller_tier} />
              <TierBadge tier={user.buyer_tier} />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant text-center">
              <div>
                <p className="font-display font-bold text-base">{user.sales_count}</p>
                <p className="text-xs text-on-surface-variant">ventas</p>
              </div>
              <div>
                <p className="font-display font-bold text-base">{user.purchases_count}</p>
                <p className="text-xs text-on-surface-variant">compras</p>
              </div>
              <div>
                <p className="font-display font-bold text-base">{user.rating} ★</p>
                <p className="text-xs text-on-surface-variant">{user.lost_claims} reclamos</p>
              </div>
            </div>
          </div>

          {/* Billetera Card (Fix Spec 7.5) */}
          <Link
            href="/billetera"
            className="block bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3 hover:border-outline"
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-base flex items-center gap-2">
                <Wallet className="w-4 h-4 text-primary" /> Mi billetera
              </span>
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-md bg-secondary-container text-on-secondary-container">
                <p className="text-xs font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Retenido
                </p>
                <p className="font-display font-bold text-lg mt-0.5">
                  {formatBsExact(wallet_summary.retenido_bob)}
                </p>
              </div>
              <div className="p-3 rounded-md bg-tertiary-container text-white">
                <p className="text-xs font-bold">Transferido este mes</p>
                <p className="font-display font-bold text-lg mt-0.5">
                  {formatBsExact(wallet_summary.transferido_mes_bob)}
                </p>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant">
              Cuenta automática: <strong className="text-on-surface">{user.bank_account.bank} {user.bank_account.account_masked}</strong>
            </p>
          </Link>
        </div>

        {/* Right Column: Menu List */}
        <div className="md:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
          {[
            { href: "/pedidos", icon: <TrendingUp className="w-5 h-5 text-primary" />, label: "Mis ventas y compras" },
            { href: "/vender", icon: <Tag className="w-5 h-5 text-primary" />, label: "Mis anuncios" },
            { href: "/guardados", icon: <Bookmark className="w-5 h-5 text-primary" />, label: "Guardados y alertas de precio" },
            { href: "/notificaciones", icon: <Bell className="w-5 h-5 text-primary" />, label: "Notificaciones" },
            { href: "/perfil/confianza", icon: <Award className="w-5 h-5 text-tertiary" />, label: "Niveles de confianza" },
            { href: "/ajustes", icon: <Settings className="w-5 h-5 text-on-surface-variant" />, label: "Ajustes" },
            { href: "/ayuda", icon: <HelpCircle className="w-5 h-5 text-on-surface-variant" />, label: "Ayuda" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center justify-between p-4 hover:bg-surface-container-low">
              <span className="flex items-center gap-3 text-sm font-semibold text-on-surface">
                {item.icon}
                {item.label}
              </span>
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
