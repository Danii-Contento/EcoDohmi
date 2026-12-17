"use client";

import React from "react";
import {
  Croissant,
  LayoutGrid,
  Leaf,
  LucideIcon,
  ShoppingBasket,
  Utensils,
  Wrench,
} from "lucide-react";
import {
  MARKETPLACE_CATEGORIES,
  MarketplaceCategoryKey,
} from "@/app/lib/marketplaceFilters";

const CATEGORY_ICONS: Record<MarketplaceCategoryKey, LucideIcon> = {
  all: LayoutGrid,
  Comida: Utensils,
  "Panadería": Croissant,
  Abarrotes: ShoppingBasket,
  Frescos: Leaf,
  Servicios: Wrench,
};

interface MarketplaceFiltersBarProps {
  selectedCategory: MarketplaceCategoryKey;
  onCategoryChange: (cat: MarketplaceCategoryKey) => void;
}

export function MarketplaceFiltersBar({
  selectedCategory,
  onCategoryChange,
}: MarketplaceFiltersBarProps) {
  return (
    <nav
      aria-label="Categorías del mercado"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
    >
      {MARKETPLACE_CATEGORIES.map((cat) => {
        const active = selectedCategory === cat.key;
        const Icon = CATEGORY_ICONS[cat.key];
        return (
          <button
            key={cat.key}
            type="button"
            aria-pressed={active}
            onClick={() => onCategoryChange(cat.key)}
            className={`shrink-0 px-4 min-h-[38px] rounded-full text-body-sm inline-flex items-center gap-1.5 transition-colors duration-state-change ease-state-change ${
              active
                ? "bg-altiplano text-crema border border-altiplano font-brand font-bold"
                : "eco-btn-ghost"
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                active ? "text-crema" : "eco-text-altiplano"
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
