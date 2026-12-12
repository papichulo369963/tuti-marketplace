"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TutiLogo } from "@/components/TutiLogo";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp" | "profile">("phone");
  const [phone, setPhone] = useState("70000001");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("Alex Rivera");
  const [zone, setZone] = useState("Equipetrol");
  const [accepted, setAccepted] = useState(true);
  const [error, setError] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleOtpChange = async (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 6);
    setOtp(clean);
    if (clean.length === 6) {
      setError("");
      try {
        await apiFetch("/api/auth/verify-otp", {
          method: "POST",
          body: JSON.stringify({ phone, code: clean }),
        });
        router.push("/");
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({ name, zone }),
    });
    router.push("/");
  };

  return (
    <main className="min-h-screen flex flex-col justify-center max-w-md mx-auto px-5 py-8 space-y-8">
      <div className="flex justify-center">
        <TutiLogo />
      </div>

      {step === "phone" && (
        <form onSubmit={handleSendOtp} className="space-y-5">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-on-surface">Entra con tu celular</h1>
            <p className="text-sm text-on-surface-variant">Te enviaremos un código por SMS o WhatsApp.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Número de celular</label>
            <div className="flex items-center h-12 rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden focus-within:border-primary">
              <span className="px-3.5 h-full flex items-center bg-surface-container text-sm font-bold text-on-surface border-r border-outline-variant">
                +591
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="70000001"
                className="flex-1 h-full px-3 text-base font-semibold focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-primary"
            />
            <span>Acepto los Términos y la Política de privacidad de TUTI.</span>
          </label>

          {error && <p className="text-xs font-semibold text-error">{error}</p>}

          <button
            type="submit"
            disabled={phone.length !== 8 || !accepted}
            className="btn-primary w-full py-3.5 text-sm font-bold disabled:opacity-40"
          >
            Enviar código
          </button>

          <div className="relative text-center my-2">
            <span className="px-3 text-xs text-on-surface-variant">o continúa con Google</span>
          </div>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="btn-outline w-full py-3 text-sm font-semibold flex items-center justify-center gap-2"
          >
            Continuar con Google
          </button>
        </form>
      )}

      {step === "otp" && (
        <div className="space-y-5">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-on-surface">Escribe el código</h1>
            <p className="text-sm text-on-surface-variant">
              Enviado a +591 {phone} ·{" "}
              <button type="button" onClick={() => setStep("phone")} className="text-primary font-semibold">
                Cambiar
              </button>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Código de 6 dígitos (demo: 482910)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => handleOtpChange(e.target.value)}
              placeholder="482910"
              className="w-full h-14 px-4 rounded-md border border-outline-variant bg-surface-container-lowest font-mono text-2xl tracking-[0.4em] text-center"
            />
          </div>

          {error && <p className="text-xs font-semibold text-error">{error}</p>}

          <div className="flex justify-between items-center text-xs text-on-surface-variant">
            <span>Se valida automáticamente al ingresar los 6 dígitos</span>
            <button type="button" onClick={() => setStep("profile")} className="text-primary font-semibold">
              Completar perfil
            </button>
          </div>
        </div>
      )}

      {step === "profile" && (
        <form onSubmit={handleProfile} className="space-y-4">
          <h1 className="font-display text-2xl font-bold">Cuéntanos de ti</h1>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Nombre y apellido</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-md border border-outline-variant bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Ciudad</label>
            <input
              type="text"
              readOnly
              value="Santa Cruz de la Sierra"
              className="w-full h-11 px-3 rounded-md border border-outline-variant bg-surface-container text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Zona</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full h-11 px-3 rounded-md border border-outline-variant bg-white text-sm"
            >
              {["Equipetrol", "Sirari", "Urbari", "Casco Viejo", "Las Palmas", "Plan 3000"].map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary w-full py-3.5 text-sm font-bold">
            Crear cuenta
          </button>
        </form>
      )}
    </main>
  );
}
