"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Compass,
  Grid2X2,
  Home,
  MessageCircle,
  Package,
  Plus,
  Search,
  User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { TutiLogo } from "./TutiLogo";

const ROOT_ROUTES = new Set(["/", "/descubrir", "/vender", "/pedidos", "/perfil"]);

export function AppShell({
  children,
  title,
  backHref,
  hideBottomNav,
  fullBleed = false,
  rightAction,
}: {
  children: React.ReactNode;
  title?: string;
  backHref?: string;
  hideBottomNav?: boolean;
  fullBleed?: boolean;
  rightAction?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadMsgs, setUnreadMsgs] = useState(0);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const isRoot = ROOT_ROUTES.has(pathname);
  const showBottomNav = hideBottomNav === undefined ? isRoot : !hideBottomNav;

  useEffect(() => {
    apiFetch<{ unread_messages: number; unread_notifications: number }>("/api/auth/me")
      .then((d) => {
        setUnreadMsgs(d.unread_messages);
        setUnreadNotifs(d.unread_notifications);
      })
      .catch(() => {});
  }, [pathname]);

  const handleDesktopSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navLinkClass = (active: boolean) =>
    `px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
      active
        ? "bg-primary text-white"
        : "text-on-surface hover:bg-surface-container"
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Desktop Unified Top Bar (Fix Spec 7.2) */}
      <header className="hidden md:block sticky top-[3px] z-40 bg-surface-container-lowest/95 backdrop-blur border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <TutiLogo />
          </Link>

          <form onSubmit={handleDesktopSearch} className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Busca en Santa Cruz"
              aria-label="Buscar en TUTI"
              className="w-full h-10 pl-10 pr-4 rounded-full bg-surface-container-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
            />
          </form>

          <nav className="flex items-center gap-1" aria-label="Navegación principal">
            <Link href="/" className={navLinkClass(pathname === "/")}>Inicio</Link>
            <Link href="/descubrir" className={navLinkClass(pathname === "/descubrir")}>Descubrir</Link>
            <Link href="/catalogo" className={navLinkClass(pathname === "/catalogo")}>Catálogo</Link>
            <Link href="/vender" className={navLinkClass(pathname.startsWith("/vender"))}>Vender</Link>
            <Link href="/pedidos" className={navLinkClass(pathname.startsWith("/pedidos"))}>Pedidos</Link>
          </nav>

          <div className="flex items-center gap-2 relative">
            <Link
              href="/mensajes"
              aria-label="Mensajes"
              className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
            >
              <MessageCircle className="w-5 h-5 text-on-surface" />
              {unreadMsgs > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                  {unreadMsgs}
                </span>
              )}
            </Link>

            <Link
              href="/notificaciones"
              aria-label="Notificaciones"
              className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
            >
              <Bell className="w-5 h-5 text-on-surface" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                  {unreadNotifs}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menú de cuenta"
              className="h-11 px-2.5 rounded-full border border-outline-variant bg-surface-container-low flex items-center gap-2 hover:bg-surface-container"
            >
              <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                AR
              </span>
              <span className="text-sm font-semibold text-on-surface">Alex R.</span>
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 top-14 w-52 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg py-1.5 z-50"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <Link href="/perfil" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-surface-container">Perfil</Link>
                <Link href="/billetera" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-surface-container">Billetera</Link>
                <Link href="/guardados" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-surface-container">Guardados</Link>
                <Link href="/ajustes" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-surface-container">Ajustes</Link>
                <Link href="/ayuda" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-surface-container">Ayuda</Link>
                <div className="my-1 border-t border-outline-variant" />
                <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-primary font-semibold hover:bg-surface-container">Cerrar sesión</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Header */}
      {!fullBleed && (
        <header className="md:hidden sticky top-[3px] z-40 bg-surface-container-lowest/95 backdrop-blur border-b border-outline-variant px-4 h-14 flex items-center justify-between gap-2">
          {isRoot && !backHref ? (
            <Link href="/" className="shrink-0">
              <TutiLogo compact />
            </Link>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => (backHref ? router.push(backHref) : router.back())}
                aria-label="Atrás"
                className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center hover:bg-surface-container shrink-0"
              >
                <ArrowLeft className="w-5 h-5 text-on-surface" />
              </button>
              <h1 className="font-display text-[20px] font-bold text-on-surface truncate">
                {title || "TUTI"}
              </h1>
            </div>
          )}

          {isRoot ? (
            <div className="flex items-center gap-1">
              <Link
                href="/catalogo"
                aria-label="Catálogo"
                className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <Grid2X2 className="w-5 h-5 text-on-surface" />
              </Link>
              <Link
                href="/notificaciones"
                aria-label="Notificaciones"
                className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <Bell className="w-5 h-5 text-on-surface" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </Link>
              <Link
                href="/mensajes"
                aria-label="Mensajes"
                className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <MessageCircle className="w-5 h-5 text-on-surface" />
                {unreadMsgs > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </Link>
            </div>
          ) : (
            <div className="flex items-center">{rightAction}</div>
          )}
        </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${fullBleed ? "" : "max-w-[1280px] w-full mx-auto px-4 md:px-5 py-4 md:py-6"} ${showBottomNav ? "pb-24 md:pb-8" : "pb-8"}`}>
        {children}
      </main>

      {/* Mobile Bottom Nav (Fix Spec 7.1 & 7.4) */}
      {showBottomNav && (
        <nav
          aria-label="Barra inferior"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest border-t border-outline-variant h-16 px-2 flex items-center justify-around"
        >
          <Link
            href="/"
            className={`flex flex-col items-center justify-center min-w-[56px] h-12 text-xs font-semibold ${
              pathname === "/" ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            Inicio
          </Link>

          <Link
            href="/descubrir"
            className={`flex flex-col items-center justify-center min-w-[56px] h-12 text-xs font-semibold ${
              pathname === "/descubrir" ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            Descubrir
          </Link>

          <Link
            href="/vender"
            className="flex flex-col items-center justify-center -mt-4"
            aria-label="Vender"
          >
            <span className="w-12 h-12 rounded-full btn-primary flex items-center justify-center shadow-md">
              <Plus className="w-6 h-6 text-white" />
            </span>
            <span className="text-xs font-semibold text-primary mt-0.5">Vender</span>
          </Link>

          <Link
            href="/pedidos"
            className={`flex flex-col items-center justify-center min-w-[56px] h-12 text-xs font-semibold ${
              pathname.startsWith("/pedidos") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Package className="w-5 h-5 mb-0.5" />
            Pedidos
          </Link>

          <Link
            href="/perfil"
            className={`flex flex-col items-center justify-center min-w-[56px] h-12 text-xs font-semibold ${
              pathname.startsWith("/perfil") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <User className="w-5 h-5 mb-0.5" />
            Perfil
          </Link>
        </nav>
      )}
    </div>
  );
}
