"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TutiLogo } from "@/components/TutiLogo";

const SLIDES = [
  {
    image: "/illustrations/bienvenida-1.png",
    label: "Pago protegido",
    title: "Tu pago queda retenido hasta que recibes",
    desc: "Pagas con QR Simple en bolivianos. El vendedor recibe su dinero cuando confirmas que todo llegó bien.",
  },
  {
    image: "/illustrations/bienvenida-2.png",
    label: "Fotos reales",
    title: "Fotos reales, vendedores verificados",
    desc: "Cada producto se fotografía directo en la app y los vendedores validan su Carnet (CI) antes de vender.",
  },
  {
    image: "/illustrations/bienvenida-3.png",
    label: "Regateo seguro",
    title: "Regatea en el chat, paga con QR",
    desc: "Envía ofertas estructuradas desde el chat y acuerda entregas en mano o envío en Santa Cruz.",
  },
];

export default function BienvenidaPage() {
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];

  return (
    <main className="min-h-screen flex flex-col justify-between max-w-md mx-auto px-5 py-6">
      <div className="flex items-center justify-center">
        <TutiLogo />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-5">
        <div className="w-full h-[320px] flex items-center justify-center">
          <img
            src={slide.image}
            alt={slide.title}
            className="max-h-full max-w-full object-contain mix-blend-multiply select-none pointer-events-none"
          />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-surface-container text-xs font-semibold text-on-surface-variant">
            {slide.label}
          </span>
          <h1 className="font-display text-2xl font-bold text-on-surface leading-tight">{slide.title}</h1>
          <p className="text-sm text-on-surface-variant">{slide.desc}</p>
        </div>

        {/* Dots */}
        <div className="flex items-center gap-2 pt-1">
          {SLIDES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-label={`Diapositiva ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === idx ? "w-7 bg-primary" : "w-2.5 bg-outline-variant"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {idx < SLIDES.length - 1 ? (
          <button
            type="button"
            onClick={() => setIdx((i) => i + 1)}
            className="btn-primary w-full py-3.5 text-sm font-bold"
          >
            Siguiente
          </button>
        ) : (
          <Link href="/login" className="btn-primary block w-full py-3.5 text-center text-sm font-bold">
            Crear cuenta
          </Link>
        )}
        <Link href="/login" className="block text-center text-sm font-semibold text-primary py-1">
          Ya tengo cuenta
        </Link>
      </div>
    </main>
  );
}
