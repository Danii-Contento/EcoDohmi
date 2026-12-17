"use client";

import React, { useMemo, useState } from "react";
import {
  ExternalLink,
  Monitor,
  Palette,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import {
  ENABLE_DELIVERY_MODE,
  SOLIDARITY_GOAL_MEALS,
} from "@/app/lib/featureFlags";
import { User } from "@/app/types/ecodohmi";

interface ScreenSpec {
  id: string;
  label: string;
  path: string;
  notes: string;
}

interface AdminDesignPreviewTabProps {
  merchants: User[];
}

type ViewportMode = "360" | "390" | "desktop";

const BASE_SCREENS: ReadonlyArray<ScreenSpec> = [
  {
    id: "home",
    label: "Inicio (Landing)",
    path: "/",
    notes: "Barra mínima con logo + Ingresar desplegable y tarjeta protagonista SwipeDishDeck.",
  },
  {
    id: "market",
    label: "Mercado del Barrio",
    path: "/marketplace",
    notes: "TopBar solidaria, hero con buscador y zona, chips de categoría, Caseras y filas.",
  },
  {
    id: "caserita",
    label: "Panel Casera",
    path: "/panel-caserita",
    notes: "Cabecera #1E4D2B, switch de tienda, pestañas Mi Tienda, Pedidos y Aprende.",
  },
  {
    id: "rider",
    label: "Panel Eco-Rider",
    path: "/panel-rider",
    notes: "Envíos disponibles, activos con Doble PIN y resumen de entregas.",
  },
  {
    id: "profile",
    label: "Perfil Vecino",
    path: "/perfil-usuario",
    notes: "Datos de entrega, historial de pedidos, modo claro/oscuro y pre-registro Padrino.",
  },
];

const PALETTE_TOKENS = [
  { name: "Verde Altiplano", hex: "#1E4D2B" },
  { name: "Terracota Casera", hex: "#D96B27" },
  { name: "Crema Papel", hex: "#FAF7F2" },
  { name: "Soft Moss", hex: "#EBF3E8" },
  { name: "Carbón Pizarra", hex: "#1F2421" },
];

export function AdminDesignPreviewTab({ merchants }: AdminDesignPreviewTabProps) {
  const screens = useMemo<ScreenSpec[]>(() => {
    const storeScreens: ScreenSpec[] = merchants
      .filter((m) => Boolean(m.slug))
      .map((m) => ({
        id: `store-${m.id}`,
        label: `Puesto: ${m.storeName || m.name}`,
        path: `/puesto/${encodeURIComponent(String(m.slug))}`,
        notes: "Portada curva, 3 métricas subrayadas, pestañas Soft Moss y tarjetas horizontales.",
      }));
    return [...BASE_SCREENS, ...storeScreens];
  }, [merchants]);

  const [selectedId, setSelectedId] = useState<string>(BASE_SCREENS[0].id);
  const [viewport, setViewport] = useState<ViewportMode>("390");
  const [reloadNonce, setReloadNonce] = useState(0);

  const activeScreen =
    screens.find((s) => s.id === selectedId) ?? BASE_SCREENS[0];
  const frameSrc = `${activeScreen.path}${
    activeScreen.path.includes("?") ? "&" : "?"
  }_preview=${reloadNonce}`;

  const frameWidthClass =
    viewport === "360"
      ? "w-[360px]"
      : viewport === "390"
      ? "w-[390px]"
      : "w-full";

  return (
    <div className="space-y-4">
      <section
        aria-label="Selector de pantalla y tamaño"
        className="rounded-2xl eco-card p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-brand text-headline-md eco-text">
              Inspector de Pantallas y Diseño
            </h2>
            <p className="text-body-sm eco-text-muted">
              Revisa cada apartado en vivo en ancho móvil o escritorio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "360", label: "360px", Icon: Smartphone },
                { id: "390", label: "390px", Icon: Smartphone },
                { id: "desktop", label: "Escritorio", Icon: Monitor },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewport === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  className={`px-3 min-h-[38px] rounded-full text-[13px] font-medium inline-flex items-center gap-1.5 transition ${
                    active ? "bg-altiplano text-crema" : "eco-btn-ghost"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="px-3 min-h-[38px] rounded-full eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 eco-text-altiplano" strokeWidth={2} />
              <span>Recargar</span>
            </button>

            <a
              href={activeScreen.path}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 min-h-[38px] rounded-full bg-terracota hover:bg-terracota-dark text-white text-[13px] font-brand font-bold inline-flex items-center gap-1.5"
            >
              <span>Abrir</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {screens.map((scr) => {
            const active = scr.id === activeScreen.id;
            return (
              <button
                key={scr.id}
                type="button"
                onClick={() => setSelectedId(scr.id)}
                className={`shrink-0 px-3.5 min-h-[38px] rounded-full text-[13px] transition ${
                  active
                    ? "bg-terracota text-white font-brand font-bold"
                    : "eco-btn-ghost font-medium"
                }`}
              >
                {scr.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="rounded-2xl eco-card p-3 sm:p-4 flex flex-col items-center gap-3 overflow-x-auto">
        <div
          className={`${frameWidthClass} max-w-full h-[640px] rounded-2xl border border-arena dark:border-altiplano overflow-hidden bg-crema shadow-card-soft transition-all duration-card-transition`}
        >
          <iframe
            key={frameSrc}
            src={frameSrc}
            title={`Vista previa de ${activeScreen.label}`}
            className="w-full h-full border-0"
          />
        </div>
      </div>

      <section
        aria-label="Ficha técnica del diseño"
        className="rounded-2xl eco-card p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-brand text-title-sm eco-text">
            <Palette className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>Detalles técnicos · {activeScreen.path}</span>
          </span>
          <span className="text-[13px] eco-text-muted tabular-nums">
            Delivery activo: {ENABLE_DELIVERY_MODE ? "Sí" : "Solo retiro"} · Meta solidaria:{" "}
            {SOLIDARITY_GOAL_MEALS} platos
          </span>
        </div>

        <p className="text-body-sm eco-text-muted">{activeScreen.notes}</p>

        <div className="flex flex-wrap items-center gap-2">
          {PALETTE_TOKENS.map((tok) => (
            <span
              key={tok.hex}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full eco-inset text-[13px] font-medium"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-arena"
                style={{ backgroundColor: tok.hex }}
              />
              <span>
                {tok.name} ({tok.hex})
              </span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
