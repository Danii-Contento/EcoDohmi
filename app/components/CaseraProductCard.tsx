"use client";

import React from "react";
import { ArrowRight, Minus, Plus, ShoppingCart, Store } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import {
  getCategoryOption,
  inferProductCategory,
} from "@/app/lib/marketplaceFilters";
import { Product } from "@/app/types/ecodohmi";

interface CaseraProductCardProps {
  product: Product;
  cartUnlocked?: boolean;
  cartQty?: number;
  onOrderClick: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onUpdateCartQty?: (productId: string, delta: number) => void;
}

/**
 * Tarjeta horizontal para la vitrina propia de la Casera (estilo Imagen 2),
 * con fondo Soft Moss (#EBF3E8), foto cuadrada redondeada y precio en Terracota (#D96B27).
 */
export function CaseraProductCard({
  product,
  cartUnlocked = false,
  cartQty = 0,
  onOrderClick,
  onAddToCart,
  onUpdateCartQty,
}: CaseraProductCardProps) {
  const categoryLabel = getCategoryOption(inferProductCategory(product)).label;

  return (
    <article className="rounded-2xl bg-soft-moss/75 dark:bg-[#1E3827]/80 border border-arena dark:border-altiplano p-3 flex items-center gap-3 transition-colors duration-state-change">
      <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-arena dark:border-altiplano bg-white dark:bg-[#1A2C21]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center eco-text-altiplano">
            <Store className="w-7 h-7" strokeWidth={2} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h2 className="font-brand text-title-sm eco-text leading-snug line-clamp-2">
          {product.name}
        </h2>
        {product.description && (
          <p className="text-body-sm eco-text-muted line-clamp-2">
            {product.description}
          </p>
        )}
        <span className="font-brand text-headline-md text-terracota font-extrabold tabular-nums pt-0.5">
          {formatBs(product.priceBs)}
        </span>
      </div>

      <div className="flex flex-col items-end justify-between self-stretch shrink-0 gap-2">
        {cartUnlocked && onAddToCart && cartQty === 0 ? (
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            aria-label={`Añadir ${product.name} al carrito`}
            className="w-8 h-8 rounded-full bg-white/90 dark:bg-[#1A2C21] border border-arena dark:border-altiplano flex items-center justify-center eco-text-altiplano hover:border-altiplano transition-colors duration-state-change"
          >
            <ShoppingCart className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full bg-white/85 dark:bg-[#1A2C21] border border-arena/70 dark:border-altiplano text-[13px] font-medium eco-text-muted">
            {categoryLabel}
          </span>
        )}

        {cartUnlocked && cartQty > 0 && onUpdateCartQty ? (
          <div className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-[#1A2C21] border border-arena dark:border-altiplano px-1.5 py-1">
            <button
              type="button"
              onClick={() => onUpdateCartQty(product.id, -1)}
              aria-label={`Quitar ${product.name}`}
              className="w-7 h-7 rounded-full hover:bg-crema dark:hover:bg-[#15241B] flex items-center justify-center eco-text"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
            <span className="min-w-[18px] text-center font-brand text-[14px] font-bold eco-text tabular-nums">
              {cartQty}
            </span>
            <button
              type="button"
              onClick={() => onUpdateCartQty(product.id, 1)}
              aria-label={`Sumar ${product.name}`}
              className="w-7 h-7 rounded-full hover:bg-crema dark:hover:bg-[#15241B] flex items-center justify-center eco-text-altiplano"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onOrderClick(product)}
            className="min-h-[38px] px-3.5 rounded-full bg-terracota hover:bg-terracota-dark text-white font-brand text-[13px] font-bold inline-flex items-center gap-1 active:scale-[0.97] transition duration-state-change"
          >
            <span>Pedir</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
