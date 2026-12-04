"use client";

import React from "react";
import Link from "next/link";
import { Heart, Lock, MapPin } from "lucide-react";
import { Product } from "@/lib/api";
import { formatBsCard } from "@/lib/format";
import { ConditionChip, TierBadge } from "./StatusPill";

export function ProductCard({
  product,
  onToggleSave,
}: {
  product: Product;
  onToggleSave?: (id: string) => void;
}) {
  const isReserved = product.status === "Reservado";

  return (
    <div className="bg-surface-container-lowest rounded-md border border-outline-variant overflow-hidden flex flex-col hover:border-outline transition-colors">
      <div className="relative aspect-square bg-surface-container-low">
        <Link href={`/producto/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </Link>
        {isReserved && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-secondary-container text-on-secondary-container">
            <Lock className="w-3 h-3" />
            Reservado
          </span>
        )}
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(product.id);
            }}
            aria-label={`Guardar ${product.title}`}
            className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white/90 border border-outline-variant flex items-center justify-center hover:bg-white"
          >
            <Heart
              className={`w-4 h-4 ${product.saved ? "fill-primary text-primary" : "text-on-surface"}`}
            />
          </button>
        )}
      </div>

      <Link href={`/producto/${product.id}`} className="p-3 flex-1 flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-lg font-bold text-on-surface">
            {formatBsCard(product.price_bob)}
          </span>
          {product.previous_price_bob && product.previous_price_bob > product.price_bob && (
            <span className="text-xs line-through text-on-surface-variant">
              {formatBsCard(product.previous_price_bob)}
            </span>
          )}
        </div>

        <h3 className="text-sm font-semibold text-on-surface line-clamp-2 leading-snug">
          {product.title}
        </h3>

        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
          <ConditionChip condition={product.condition} />
        </div>

        <div className="mt-auto pt-2 flex items-center justify-between gap-1 text-xs text-on-surface-variant">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {product.zone} · {product.distance_km} km
          </span>
        </div>

        {product.seller && (
          <div className="pt-1">
            <TierBadge tier={product.seller.seller_tier} />
          </div>
        )}
      </Link>
    </div>
  );
}
