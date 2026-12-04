"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface ThreadItem {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  state_label: string;
  updated_at: string;
  unread: number;
  last_preview: string;
  counterpart: { handle: string; name: string };
}

export default function MensajesPage() {
  const [threads, setThreads] = useState<ThreadItem[]>([]);
  const [tab, setTab] = useState("Todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ threads: ThreadItem[] }>(`/api/threads?tab=${encodeURIComponent(tab)}`)
      .then((d) => setThreads(d.threads))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <AppShell title="Mensajes" backHref="/" hideBottomNav>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex gap-2">
          {["Todos", "Comprando", "Vendiendo"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-full text-xs font-semibold ${
                tab === t
                  ? "bg-primary text-white"
                  : "bg-surface-container-lowest border border-outline-variant text-on-surface"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-md bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="p-8 rounded-md bg-surface-container-lowest border border-outline-variant text-center">
            <p className="font-semibold text-on-surface">No tienes conversaciones aún</p>
            <p className="text-xs text-on-surface-variant mt-1">
              Pregunta o haz una oferta desde cualquier producto.
            </p>
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
            {threads.map((t) => (
              <Link
                key={t.id}
                href={`/mensajes/${t.id}`}
                className="flex items-center gap-3 p-3.5 hover:bg-surface-container-low transition-colors"
              >
                <img
                  src={t.product_image}
                  alt={t.product_title}
                  className="w-14 h-14 rounded-md object-cover border border-outline-variant shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-on-surface truncate">{t.counterpart.name}</p>
                    <span className="text-xs text-on-surface-variant shrink-0">{t.updated_at}</span>
                  </div>
                  <p className="text-xs font-semibold text-on-surface-variant truncate">{t.product_title}</p>
                  <p className="text-xs text-on-surface truncate mt-0.5">{t.last_preview}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-container">
                    {t.state_label}
                  </span>
                  {t.unread > 0 && (
                    <span className="w-5 h-5 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                      {t.unread}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
