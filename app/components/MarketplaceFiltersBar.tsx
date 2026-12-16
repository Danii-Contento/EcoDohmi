"use client";

import React from "react";
import {
  Croissant,
  LayoutGrid,
  Leaf,
  LucideIcon,
  MapPin,
  Search,
  ShoppingBasket,
  Utensils,
  Wrench,
} from "lucide-react";
import {
  MARKETPLACE_CATEGORIES,
  MarketplaceCategoryKey,
} from "@/app/lib/marketplaceFilters";
import { EL_ALTO_ZONES } from "@/app/lib/zonesElAlto";

const CATEGORY_ICONS: Record<MarketplaceCategoryKey, LucideIcon> = {
  all: LayoutGrid,
  Comida: Utensils,
  "Panadería": Croissant,
  Abarrotes: ShoppingBasket,
  Frescos: Leaf,
  Servicios: Wrench,
};

interface MarketplaceFiltersBarProps {
  caseraSlug: string;
  searchQuery: string;
  selectedZoneId: string;
  selectedCategory: MarketplaceCategoryKey;
  onSearchChange: (q: string) => void;
  onZoneChange: (zoneId: string) => void;
  onCategoryChange: (cat: MarketplaceCategoryKey) => void;
}

export function MarketplaceFiltersBar({
  caseraSlug,
  searchQuery,
  selectedZoneId,
  selectedCategory,
  onSearchChange,
  onZoneChange,
  onCategoryChange,
}: MarketplaceFiltersBarProps) {
  return (
    <section aria-label="Filtros del mercado" className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2 flex items-center rounded-xl eco-input px-3">
          <Search className="w-4 h-4 eco-text-altiplano shrink-0 mr-2" strokeWidth={2} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar almuerzo, pan, abarrotes o puestito..."
            className="flex-1 min-h-[46px] bg-transparent text-[14px] eco-text focus:outline-none"
          />
        </div>

        {!caseraSlug && (
          <div className="relative flex items-center rounded-xl eco-input px-3">
            <MapPin className="w-4 h-4 text-terracota shrink-0 mr-1.5" strokeWidth={2} />
            <select
              aria-label="Filtrar por zona de El Alto"
              value={selectedZoneId}
              onChange={(e) => onZoneChange(e.target.value)}
              className="flex-1 min-h-[46px] bg-transparent text-[14px] font-medium eco-text focus:outline-none"
            >
              <option value="all">Todas las zonas</option>
              {EL_ALTO_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {MARKETPLACE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.key;
          const Icon = CATEGORY_ICONS[cat.key];
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onCategoryChange(cat.key)}
              className={`px-3 min-h-[40px] rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 transition ${
                active ? "bg-terracota text-white" : "eco-btn-ghost"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-white" : "eco-text-altiplano"
                }`}
                strokeWidth={2}
              />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
