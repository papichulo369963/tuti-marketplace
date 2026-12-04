"use client";

import React from "react";
import { Check, ShieldCheck, X } from "lucide-react";

export function PagoProtegidoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  const steps = [
    { n: "1", title: "Pagas por QR", desc: "Tu dinero queda retenido en TUTI, no lo recibe el vendedor todavía." },
    { n: "2", title: "El vendedor envía o entrega en mano", desc: "Coordinan en el chat o despacha con foto de respaldo." },
    { n: "3", title: "Revisas al recibir", desc: "Tienes 48 horas tras la entrega por envío, o revisas antes de dar tu código en mano." },
    { n: "4", title: "Liberamos al vendedor", desc: "Si todo está bien, transferimos a su banco. Si no, te ayudamos con tu reclamo." },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
      <div className="bg-surface-container-lowest w-full sm:max-w-lg rounded-t-xl sm:rounded-xl border border-outline-variant p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-tertiary" />
            <h2 className="font-display text-lg font-bold text-on-surface">Cómo funciona el pago protegido</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mb-5">
          {steps.map((s) => (
            <div key={s.n} className="flex gap-3 items-start p-3 rounded-md bg-surface-container-low">
              <span className="w-7 h-7 rounded-full bg-tertiary text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                {s.n}
              </span>
              <div>
                <p className="font-semibold text-sm text-on-surface">{s.title}</p>
                <p className="text-xs text-on-surface-variant mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-md border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-tertiary mb-1.5">Qué cubre</p>
            <ul className="space-y-1 text-xs text-on-surface-variant">
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-tertiary shrink-0" /> No llegó el producto</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-tertiary shrink-0" /> No es lo descrito o no funciona</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-tertiary shrink-0" /> Llegó dañado o es otro producto</li>
            </ul>
          </div>
          <div className="p-3 rounded-md border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-on-surface mb-1.5">Qué no cubre</p>
            <ul className="space-y-1 text-xs text-on-surface-variant">
              <li className="flex items-center gap-1.5"><X className="w-3.5 h-3.5 text-outline shrink-0" /> Arrepentirse de un usado</li>
              <li className="flex items-center gap-1.5"><X className="w-3.5 h-3.5 text-outline shrink-0" /> Pagos realizados fuera de TUTI</li>
              <li className="flex items-center gap-1.5"><X className="w-3.5 h-3.5 text-outline shrink-0" /> Acuerdos fuera del chat de TUTI</li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-on-surface-variant bg-surface-container px-3 py-2 rounded-md mb-4">
          Comisión: 0,5% para quien compra y 0,5% para quien vende sobre el precio del producto.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="btn-primary w-full py-3 text-sm font-semibold"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
