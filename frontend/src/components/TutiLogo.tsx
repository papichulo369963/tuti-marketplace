import React from "react";

export function TutiLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Llamita cuadradita con lentes (marca única TUTI) */}
      <svg
        viewBox="0 0 44 44"
        className="w-9 h-9 shrink-0"
        aria-label="Logo TUTI"
      >
        {/* Orejas largas de llama */}
        <path d="M11 4 L16 14 L9 15 Z" fill="#FFF1EF" stroke="#B10806" strokeWidth="2" strokeLinejoin="round" />
        <path d="M33 4 L28 14 L35 15 Z" fill="#FFF1EF" stroke="#B10806" strokeWidth="2" strokeLinejoin="round" />
        {/* Cara cuadradita */}
        <rect x="8" y="11" width="28" height="25" rx="8" fill="#FFFFFF" stroke="#B10806" strokeWidth="2.2" />
        {/* Copete de lana */}
        <path d="M14 11 Q18 6 22 10 Q26 6 30 11" fill="#FECF2A" stroke="#B10806" strokeWidth="1.8" strokeLinecap="round" />
        {/* Lentes */}
        <rect x="11" y="18" width="9.5" height="7" rx="2.5" fill="#FFF8F6" stroke="#1F1A19" strokeWidth="2" />
        <rect x="23.5" y="18" width="9.5" height="7" rx="2.5" fill="#FFF8F6" stroke="#1F1A19" strokeWidth="2" />
        <line x1="20.5" y1="21" x2="23.5" y2="21" stroke="#1F1A19" strokeWidth="2" />
        {/* Ojos dentro de los lentes */}
        <circle cx="15.7" cy="21.5" r="1.4" fill="#1F1A19" />
        <circle cx="28.3" cy="21.5" r="1.4" fill="#1F1A19" />
        {/* Boquita */}
        <path d="M19 29 Q22 31.5 25 29" fill="none" stroke="#B10806" strokeWidth="2" strokeLinecap="round" />
        {/* Detalle tricolor sutil */}
        <rect x="13" y="34" width="6" height="2.5" rx="1" fill="#D52B1E" />
        <rect x="19" y="34" width="6" height="2.5" rx="1" fill="#FECF2A" />
        <rect x="25" y="34" width="6" height="2.5" rx="1" fill="#007934" />
      </svg>
      <div className="leading-tight">
        <span className="font-display text-lg font-bold tracking-tight text-primary block">TUTI</span>
        {!compact && (
          <span className="text-[11px] font-medium text-on-surface-variant block -mt-0.5">
            Tu tiendita de confianza
          </span>
        )}
      </div>
    </div>
  );
}
