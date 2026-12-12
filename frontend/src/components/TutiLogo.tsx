import React from "react";

// Julio's Tuti logo, exactly as in his Stitch screens (packages/ui/logo):
// red rounded square with the white "verified_user" shield (Google Material Symbols,
// Apache-2.0), then "TUTI", the slogan and a small Bolivian flag.
const SHIELD = "m436-347 228-228-42-41-183 183-101-101-44 44 142 143Zm44 266q-140-35-230-162.5T160-523v-238l320-120 320 120v238q0 152-90 279.5T480-81Zm0-62q115-38 187.5-143.5T740-523v-196l-260-98-260 98v196q0 131 72.5 236.5T480-143Zm0-337Z";

export function TutiLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 select-none" role="img" aria-label="Tuti">
      <div className="w-9 h-9 rounded bg-primary flex items-center justify-center shrink-0">
        <svg viewBox="0 -960 960 960" className="w-[18px] h-[18px]" aria-hidden="true">
          <path d={SHIELD} fill="#FFFFFF" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-display text-lg font-bold leading-none text-on-surface">TUTI</span>
        {!compact && (
          <span className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
            Tu tiendita de confianza
            <svg viewBox="0 0 18 12" className="w-3.5 h-2.5 rounded-sm shrink-0" aria-hidden="true">
              <rect width="18" height="4" y="0" fill="#D52B1E" />
              <rect width="18" height="4" y="4" fill="#F9E300" />
              <rect width="18" height="4" y="8" fill="#007934" />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
