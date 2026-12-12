"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const FAQS = [
  { q: "¿Cómo funciona el pago protegido?", a: "Pagas por QR y TUTI retiene el dinero hasta que recibes el producto y confirmas que coincide con el anuncio." },
  { q: "¿Cuándo recibo mi dinero como vendedor?", a: "En entrega en mano al ingresar el código del comprador; en envío al confirmar o tras 48 horas sin reclamos. Se transfiere automáticamente a tu cuenta bancaria verificada." },
  { q: "¿Cómo regateo en TUTI?", a: "Desde cualquier producto con 'Hacer oferta' envías una oferta estructurada en el chat (mínimo 50%). Si aceptan, el precio queda protegido." },
  { q: "¿Cómo abro un reclamo?", a: "Desde el detalle de tu pedido toca 'Tengo un problema' dentro de las 48 horas posteriores a la entrega." },
  { q: "¿Cuánto cobra TUTI?", a: "Comisión fija de 0,5% para quien compra y 0,5% para quien vende sobre el precio acordado del producto." },
];

export default function AyudaPage() {
  const [q, setQ] = useState("");
  const filtered = FAQS.filter((f) => f.q.toLowerCase().includes(q.toLowerCase()) || f.a.toLowerCase().includes(q.toLowerCase()));

  return (
    <AppShell title="Ayuda" backHref="/perfil" hideBottomNav>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="¿En qué te ayudamos?"
            className="w-full h-11 pl-10 pr-4 rounded-full bg-surface-container-lowest border border-outline-variant text-sm"
          />
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant">
          {filtered.map((item) => (
            <div key={item.q} className="p-4 space-y-1">
              <h2 className="font-bold text-sm text-on-surface">{item.q}</h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href="https://wa.me/59170000001"
            target="_blank"
            rel="noreferrer"
            className="btn-tertiary py-3 px-4 text-center text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Hablar por WhatsApp
          </a>
          <Link href="/pedidos" className="btn-outline py-3 px-4 text-center text-sm font-semibold">
            Mis reclamos
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
