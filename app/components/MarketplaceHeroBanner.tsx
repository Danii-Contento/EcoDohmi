"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  ChevronDown,
  MapPin,
  Search,
  Store,
  User as UserIcon,
} from "lucide-react";
import { ENABLE_DELIVERY_MODE } from "@/app/lib/featureFlags";
import { EL_ALTO_ZONES } from "@/app/lib/zonesElAlto";
import { User } from "@/app/types/ecodohmi";

interface MarketplaceHeroBannerProps {
  buyer: User | null;
  searchQuery: string;
  selectedZoneId: string;
  onSearchChange: (q: string) => void;
  onZoneChange: (zoneId: string) => void;
  onOpenMandado: () => void;
}

export function MarketplaceHeroBanner({
  buyer,
  searchQuery,
  selectedZoneId,
  onSearchChange,
  onZoneChange,
  onOpenMandado,
}: MarketplaceHeroBannerProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <section
      aria-label="Mercado del Barrio"
      className="relative rounded-2xl bg-altiplano text-crema px-4 pt-3.5 pb-4 shadow-card-soft space-y-3.5"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <svg
          className="w-full h-full opacity-[0.08]"
          viewBox="0 0 390 190"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path
            d="M45 186 C45 78, 112 24, 195 24 C278 24, 345 78, 345 186"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M82 186 C82 98, 132 52, 195 52 C258 52, 308 98, 308 186"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Barra superior: volver a Inicio + botón desplegable Ingresar */}
      <div className="relative flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-crema text-[13px] font-medium transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Inicio</span>
        </Link>

        <div className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="px-3.5 min-h-[36px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-crema text-[13px] font-brand font-bold inline-flex items-center gap-1.5 transition duration-state-change active:scale-[0.97]"
          >
            <UserIcon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{buyer ? buyer.name.split(" ")[0] : "Ingresar"}</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform duration-state-change ${
                menuOpen ? "rotate-180" : ""
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-40"
              />
              <div
                role="menu"
                aria-label="Opciones de acceso"
                className="absolute right-0 top-full mt-2 w-60 rounded-2xl eco-card p-1.5 shadow-card-lift z-50 flex flex-col gap-1"
              >
                <Link
                  href="/panel-caserita"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <Store className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Abrir Mi puestito
                  </span>
                </Link>

                <Link
                  href="/panel-rider"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <Bike className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Comenzar a repartir
                  </span>
                </Link>

                <Link
                  href="/perfil-usuario"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <UserIcon className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Entrar a mi perfil
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Título centrado protagonista */}
      <div className="relative text-center space-y-1">
        <span className="inline-block text-[13px] font-medium text-crema/85">
          El Alto, Bolivia
        </span>
        <h1 className="font-brand text-[26px] leading-[30px] tracking-[-0.3px] font-extrabold text-white">
          Mercado del Barrio
        </h1>
      </div>

      {/* Barra de búsqueda superior + selector de zona */}
      <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="sm:col-span-2 flex items-center rounded-full bg-white dark:bg-[#1A2C21] border border-arena dark:border-altiplano px-4 shadow-card-soft">
          <Search
            className="w-4 h-4 eco-text-altiplano shrink-0 mr-2"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar almuerzo, pan, abarrotes o puestito..."
            aria-label="Buscar en el mercado"
            className="flex-1 min-h-[44px] bg-transparent text-[14px] eco-text focus:outline-none"
          />
        </div>

        <div className="flex items-center rounded-full bg-white dark:bg-[#1A2C21] border border-arena dark:border-altiplano px-3.5 shadow-card-soft">
          <MapPin
            className="w-4 h-4 text-terracota shrink-0 mr-1.5"
            strokeWidth={2}
            aria-hidden="true"
          />
          <select
            aria-label="Filtrar por zona de El Alto"
            value={selectedZoneId}
            onChange={(e) => onZoneChange(e.target.value)}
            className="flex-1 h-[44px] bg-transparent text-[14px] font-medium eco-text focus:outline-none"
          >
            <option value="all">Todas las zonas</option>
            {EL_ALTO_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {ENABLE_DELIVERY_MODE && (
        <button
          type="button"
          onClick={onOpenMandado}
          className="relative w-full rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition duration-state-change"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-terracota text-white flex items-center justify-center shrink-0">
              <Bike className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <strong className="font-brand text-[14px] font-bold text-white block truncate">
                ¿Necesitas un Mandado Libre?
              </strong>
              <span className="text-[13px] text-crema/90 block truncate tabular-nums">
                Movilidad sin emisiones · Bs 11–12
              </span>
            </div>
          </div>
          <span className="px-3 min-h-[34px] rounded-full bg-terracota text-white text-[13px] font-brand font-bold inline-flex items-center gap-1 shrink-0">
            <span>Pedir</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      )}
    </section>
  );
}
