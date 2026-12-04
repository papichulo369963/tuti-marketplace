"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, CheckCircle2, Lock, Tag } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  at: string;
  group: string;
  read: boolean;
  href: string;
}

const ICONS: Record<string, React.ReactNode> = {
  payment: <Lock className="w-4 h-4 text-on-secondary-container" />,
  release: <CheckCircle2 className="w-4 h-4 text-tertiary" />,
  offer: <Tag className="w-4 h-4 text-primary" />,
  price_drop: <Tag className="w-4 h-4 text-tertiary" />,
  claim: <AlertTriangle className="w-4 h-4 text-error" />,
};

export default function NotificacionesPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => {
    apiFetch<{ notifications: NotificationItem[] }>("/api/notifications").then((d) => setItems(d.notifications));
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await apiFetch("/api/notifications/read-all", { method: "POST" });
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const groups = ["Hoy", "Esta semana"];

  return (
    <AppShell
      title="Notificaciones"
      backHref="/perfil"
      hideBottomNav
      rightAction={
        <button type="button" onClick={markAllRead} className="text-xs font-semibold text-primary">
          Marcar leídas
        </button>
      }
    >
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="hidden md:flex justify-between items-center">
          <h1 className="font-display text-2xl font-bold">Notificaciones</h1>
          <button type="button" onClick={markAllRead} className="text-xs font-semibold text-primary">
            Marcar todas como leídas
          </button>
        </div>

        {groups.map((grp) => {
          const list = items.filter((n) => n.group === grp);
          if (list.length === 0) return null;
          return (
            <section key={grp} className="space-y-2">
              <h2 className="text-xs font-bold text-on-surface-variant uppercase tracking-wide">{grp}</h2>
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden">
                {list.map((n) => (
                  <Link
                    key={n.id}
                    href={n.href}
                    className={`flex items-start gap-3 p-4 hover:bg-surface-container-low ${
                      n.read ? "" : "bg-surface-container-low/70"
                    }`}
                  >
                    <span className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                      {ICONS[n.type] || <Bell className="w-4 h-4 text-primary" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-on-surface">{n.title}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">{n.body}</p>
                      <p className="text-xs text-on-surface-variant mt-1">{n.at}</p>
                    </div>
                    {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-primary mt-2 shrink-0" />}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}
