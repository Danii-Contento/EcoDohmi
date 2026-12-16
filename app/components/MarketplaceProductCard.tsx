"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Clock, MapPin, ShoppingCart, Store } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import {
  getCategoryOption,
  inferProductCategory,
} from "@/app/lib/marketplaceFilters";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Product } from "@/app/types/ecodohmi";

interface MarketplaceProductCardProps {
  product: Product;
  disabled?: boolean;
  hideStoreLink?: boolean;
  cartUnlocked?: boolean;
  onOrderClick: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export function MarketplaceProductCard({
  product,
  disabled = false,
  hideStoreLink = false,
  cartUnlocked = false,
  onOrderClick,
  onAddToCart,
}: MarketplaceProductCardProps) {
  const category = inferProductCategory(product);
  const categoryOption = getCategoryOption(category);
  const zoneLabel = getZoneName(product.sellerZoneId);

  return (
    <article className="rounded-2xl eco-card overflow-hidden flex flex-col transition-all">
      <div className="p-3 pb-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-crema dark:bg-altiplano/30 border border-arena dark:border-altiplano">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-altiplano">
              <Store className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
              <span className="text-[13px] font-medium eco-text-muted">
                {categoryOption.label}
              </span>
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-altiplano text-crema text-[13px] font-medium">
              <span className="w-2 h-2 rounded-full bg-terracota" aria-hidden="true" />
              <span>Abierto</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/95 dark:bg-altiplano text-carbon dark:text-crema border border-arena text-[13px] font-medium">
              {categoryOption.label}
            </span>
          </div>

          {product.sellerIsCertified && (
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-terracota text-white text-[13px] font-medium">
              <Award className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Casera Certificada</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="flex items-start gap-2.5">
            {product.sellerAvatarUrl ? (
              <img
                src={product.sellerAvatarUrl}
                alt={product.sellerName}
                className="w-10 h-10 rounded-xl object-cover border border-arena shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center eco-text-altiplano shrink-0">
                <Store className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              {!hideStoreLink && product.sellerSlug ? (
                <Link
                  href={`/marketplace?casera=${encodeURIComponent(product.sellerSlug)}`}
                  className="font-brand text-[15px] font-bold eco-text-altiplano hover:underline truncate block"
                >
                  {product.sellerName}
                </Link>
              ) : (
                <span className="font-brand text-[15px] font-bold eco-text-altiplano truncate block">
                  {product.sellerName}
                </span>
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] eco-text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin
                    className="w-3.5 h-3.5 text-terracota shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{zoneLabel}</span>
                </span>
                {product.sellerSchedule && (
                  <span className="inline-flex items-center gap-1">
                    <Clock
                      className="w-3.5 h-3.5 eco-text-altiplano shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{product.sellerSchedule}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="font-brand text-lg font-bold eco-text leading-snug">
              {product.name}
            </h2>
            {product.description && (
              <p className="text-[14px] eco-text-muted leading-relaxed line-clamp-2">
                {product.description}
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-arena dark:border-altiplano flex items-end justify-between gap-3">
          <div>
            <span className="block text-[13px] eco-text-muted">
              Precio real · 0% comisión
            </span>
            <span className="font-brand text-[20px] font-extrabold eco-text tabular-nums leading-tight block">
              {formatBs(product.priceBs)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {cartUnlocked && onAddToCart && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onAddToCart(product)}
                aria-label={`Añadir ${product.name} al carrito`}
                className="min-h-[48px] px-3 rounded-xl eco-btn-ghost font-brand text-[13px] font-bold inline-flex items-center gap-1 active:scale-[0.98] transition disabled:opacity-60"
              >
                <ShoppingCart className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                <span>+ Carrito</span>
              </button>
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={() => onOrderClick(product)}
              className="min-h-[48px] px-4 rounded-xl eco-btn-cta font-brand text-[15px] font-bold active:scale-[0.98] transition disabled:opacity-60 inline-flex items-center gap-1.5 shrink-0"
            >
              <span>Pedir</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
