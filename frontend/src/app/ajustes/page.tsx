"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div>
        <p className="text-sm font-semibold text-on-surface">{label}</p>
        {description && <p className="text-xs text-on-surface-variant mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
          checked ? "bg-tertiary" : "bg-surface-dim"
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function AjustesPage() {
  const [settings, setSettings] = useState({
    notify_payments: true,
    notify_offers: true,
    notify_price_drops: true,
    start_mode: "Inicio",
    hide_exact_zone: true,
  });
  const [phone, setPhone] = useState("+591 76412890");
  const [bank, setBank] = useState("Banco Unión ****4821");
  const [toast, setToast] = useState("");

  useEffect(() => {
    apiFetch<{ user: { phone: string; bank_account: { bank: string; account_masked: string }; settings: typeof settings } }>("/api/auth/me")
      .then((d) => {
        setPhone(d.user.phone);
        setBank(`${d.user.bank_account.bank} ${d.user.bank_account.account_masked}`);
        if (d.user.settings) setSettings(d.user.settings);
      })
      .catch(() => {});
  }, []);

  const toggleSetting = async (key: keyof typeof settings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    await apiFetch("/api/auth/profile", { method: "PATCH", body: JSON.stringify({ settings: updated }) });
    setToast("Preferencia guardada");
    setTimeout(() => setToast(""), 1800);
  };

  return (
    <AppShell title="Ajustes" backHref="/perfil" hideBottomNav>
      <div className="max-w-2xl mx-auto space-y-5">
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
          <div className="p-4">
            <h2 className="text-xs font-bold text-on-surface-variant uppercase">Cuenta y cobros</h2>
          </div>
          <div className="p-4 flex justify-between text-sm">
            <span className="font-semibold">Celular verificado</span>
            <span className="text-on-surface-variant">{phone}</span>
          </div>
          <div className="p-4 flex justify-between text-sm">
            <span className="font-semibold">Cuenta bancaria de cobro</span>
            <span className="text-on-surface-variant">{bank}</span>
          </div>
        </section>

        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
          <div className="p-4">
            <h2 className="text-xs font-bold text-on-surface-variant uppercase">Notificaciones</h2>
          </div>
          <SwitchRow
            label="Pagos y entregas"
            description="Avisos cuando pagan, despachan o liberan dinero"
            checked={settings.notify_payments}
            onChange={() => toggleSetting("notify_payments")}
          />
          <SwitchRow
            label="Ofertas y mensajes"
            description="Nuevas ofertas y contraofertas en el chat"
            checked={settings.notify_offers}
            onChange={() => toggleSetting("notify_offers")}
          />
          <SwitchRow
            label="Bajadas de precio"
            description="Productos guardados que bajen de precio"
            checked={settings.notify_price_drops}
            onChange={() => toggleSetting("notify_price_drops")}
          />
        </section>

        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
          <div className="p-4">
            <h2 className="text-xs font-bold text-on-surface-variant uppercase">Privacidad y app</h2>
          </div>
          <SwitchRow
            label="Ocultar dirección exacta antes del pago"
            description="Solo mostramos tu zona aproximada hasta que paguen"
            checked={settings.hide_exact_zone}
            onChange={() => toggleSetting("hide_exact_zone")}
          />
          <div className="p-4 flex justify-between text-sm">
            <span className="font-semibold">Idioma</span>
            <span className="text-on-surface-variant">Español (Bolivia)</span>
          </div>
        </section>

        <div className="flex flex-col gap-2 pt-2">
          <Link href="/login" className="btn-outline w-full py-3 text-center text-sm font-bold text-error">
            Cerrar sesión
          </Link>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-inverse-surface text-inverse-on-surface text-xs font-semibold">
          {toast}
        </div>
      )}
    </AppShell>
  );
}
