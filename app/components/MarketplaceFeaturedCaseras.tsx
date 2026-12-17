"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Check, Store } from "lucide-react";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Product } from "@/app/types/ecodohmi";

interface FeaturedCaseraItem {
  sellerId: string;
  name: string;
  slug?: string | null;
  avatarUrl?: string;
  zoneId?: string | null;
  isCertified?: boolean;
}

interface MarketplaceFeaturedCaserasProps {
  products: Product[];
}

export function MarketplaceFeaturedCaseras({
  products,
}: MarketplaceFeaturedCaserasProps) {
  const featuredCaseras = useMemo<FeaturedCaseraItem[]>(() => {
    const bySeller = new Map<string, FeaturedCaseraItem>();
    for (const p of products) {
      if (!p.sellerId || bySeller.has(p.sellerId)) continue;
      bySeller.set(p.sellerId, {
        sellerId: p.sellerId,
        name: p.sellerName,
        slug: p.sellerSlug,
        avatarUrl: p.sellerAvatarUrl,
        zoneId: p.sellerZoneId,
        isCertified: p.sellerIsCertified,
      });
    }
    return Array.from(bySeller.values());
  }, [products]);

  if (featuredCaseras.length === 0) return null;

  return (
    <section aria-labelledby="heading-caseras" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="heading-caseras" className="font-brand text-headline-md eco-text">
          Caseras cerca de ti
        </h2>
        <span className="text-body-sm eco-text-muted tabular-nums">
          {featuredCaseras.length} {featuredCaseras.length === 1 ? "puesto" : "puestos"}
        </span>
      </div>

      <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
        {featuredCaseras.map((casera, idx) => (
          <Link
            key={casera.sellerId}
            href={
              casera.slug
                ? `/puesto/${encodeURIComponent(casera.slug)}`
                : "/marketplace"
            }
            className="shrink-0 w-28 flex flex-col items-center gap-1.5 text-center group"
          >
            <div className="relative">
              <div
                className={`w-16 h-16 rounded-full border-2 p-0.5 bg-white dark:bg-[#1A2C21] overflow-hidden flex items-center justify-center ${
                  casera.isCertified || idx === 0
                    ? "border-altiplano dark:border-crema/70"
                    : "border-arena dark:border-altiplano"
                }`}
              >
                {casera.avatarUrl ? (
                  <img
                    src={casera.avatarUrl}
                    alt={casera.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div className="w-full h-full rounded-full eco-inset flex items-center justify-center eco-text-altiplano">
                    <Store className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
                  </div>
                )}
              </div>
              {casera.isCertified && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-altiplano text-crema text-[13px] font-medium whitespace-nowrap">
                  <Check className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Certificada</span>
                </span>
              )}
            </div>
            <span className="mt-1 font-brand text-title-sm eco-text leading-tight line-clamp-2">
              {casera.name}
            </span>
            <span className="text-body-sm eco-text-muted truncate max-w-full">
              {getZoneName(casera.zoneId)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
