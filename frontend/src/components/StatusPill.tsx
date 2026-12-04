import React from "react";
import { AlertTriangle, CheckCircle2, Clock, Lock, ShieldCheck, Star, Tag, Truck } from "lucide-react";

export function OrderStatePill({ state }: { state: string }) {
  if (state === "Liberado" || state === "Transferido") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-tertiary-container text-white">
        <CheckCircle2 className="w-3.5 h-3.5" />
        {state}
      </span>
    );
  }
  if (state === "En reclamo" || state === "Expirado") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-error-container text-on-error-container">
        <AlertTriangle className="w-3.5 h-3.5" />
        {state}
      </span>
    );
  }
  if (state === "Pagado (retenido)" || state === "Retenido" || state === "Entregado") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-secondary-container text-on-secondary-container">
        <Lock className="w-3.5 h-3.5" />
        {state}
      </span>
    );
  }
  if (state === "Despachado") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-surface-container-high text-on-surface border border-outline-variant">
        <Truck className="w-3.5 h-3.5" />
        {state}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-surface-container-high text-on-surface-variant">
      <Clock className="w-3.5 h-3.5" />
      {state}
    </span>
  );
}

export function ConditionChip({ condition }: { condition: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium bg-surface-container-high text-on-surface">
      <Tag className="w-3 h-3 text-on-surface-variant" />
      {condition}
    </span>
  );
}

export function TierBadge({ tier }: { tier: string }) {
  const isStar = tier.includes("Estrella");
  const isTrusted = tier.includes("Confiable");
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border border-outline-variant bg-surface-container-lowest text-on-surface">
      {isStar ? (
        <Star className="w-3 h-3 text-secondary fill-secondary-container" />
      ) : isTrusted ? (
        <ShieldCheck className="w-3 h-3 text-tertiary" />
      ) : (
        <CheckCircle2 className="w-3 h-3 text-on-surface-variant" />
      )}
      {tier}
    </span>
  );
}
