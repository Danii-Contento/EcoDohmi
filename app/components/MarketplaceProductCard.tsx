"use client";

import React from "react";
import Link from "next/link";
import { Award, ShoppingCart, Store } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { Product } from "@/app/types/ecodohmi";

interface MarketplaceProductCardProps {
  product: Product;
  disabled?: boolean;
  cartUnlocked?: boolean;
  onOrderClick: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

/**
 * Tarjeta vertical compacta estilo Imagen 1 para el catálogo del Mercado:
 * foto cuadrada superior, nombre, enlace al espacio de la Casera, precio en Bs y botón pill Terracota.
 */
export function MarketplaceProductCard({
  product,
  disabled = false,
  cartUnlocked = false,
  onOrderClick,
  onAddToCart,
}: MarketplaceProductCardProps) {
  return (
    <article className="rounded-2xl eco-card p-2 flex flex-col gap-2 h-full transition-colors duration-state-change">
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-crema dark:bg-altiplano/30 border border-arena/70 dark:border-altiplano">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center eco-text-altiplano">
            <Store className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
          </div>
        )}

        {product.sellerIsCertified && (
          <span
            title="Casera Certificada"
            aria-label="Casera Certificada"
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-terracota text-white flex items-center justify-center shadow-card-soft"
          >
            <Award className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-0.5 px-0.5">
        <h3 className="font-brand text-[13px] sm:text-[14px] font-bold eco-text leading-snug line-clamp-2">
          {product.name}
        </h3>

        {product.sellerSlug ? (
          <Link
            href={`/puesto/${encodeURIComponent(product.sellerSlug)}`}
            className="text-[13px] eco-text-muted hover:eco-text-altiplano hover:underline truncate"
          >
            {product.sellerName}
          </Link>
        ) : (
          <span className="text-[13px] eco-text-muted truncate">
            {product.sellerName}
          </span>
        )}

        <span className="font-brand text-[14px] font-extrabold eco-text-altiplano tabular-nums mt-auto pt-0.5">
          {formatBs(product.priceBs)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 pt-0.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onOrderClick(product)}
          className="flex-1 min-h-[36px] px-2.5 rounded-full bg-terracota hover:bg-terracota-dark text-white font-brand text-[13px] font-bold inline-flex items-center justify-center active:scale-[0.97] transition duration-state-change disabled:opacity-60"
        >
          Pedir
        </button>

        {cartUnlocked && onAddToCart && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onAddToCart(product)}
            aria-label={`Añadir ${product.name} al carrito`}
            className="w-9 h-9 rounded-full eco-btn-ghost inline-flex items-center justify-center shrink-0 active:scale-[0.97] transition duration-state-change disabled:opacity-60"
          >
            <ShoppingCart
              className="w-4 h-4 eco-text-altiplano"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    </article>
  );
}
