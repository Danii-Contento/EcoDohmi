"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  Copy,
  Globe,
  MapPin,
  MessageCircle,
  Package,
  Store,
} from "lucide-react";
import { MarketplaceCategoryKey } from "@/app/lib/marketplaceFilters";

interface CategoryTabItem {
  key: MarketplaceCategoryKey;
  label: string;
}

interface CaseraStorefrontHeaderProps {
  storeTitle: string;
  slug: string;
  zoneLabel: string;
  address?: string;
  schedule?: string;
  description?: string;
  isCertified?: boolean;
  productCount?: number;
  coverImage: string;
  shareUrl: string;
  copiedLink: boolean;
  onCopyLink: () => void;
  availableCategories: CategoryTabItem[];
  selectedCategory: MarketplaceCategoryKey;
  onSelectCategory: (cat: MarketplaceCategoryKey) => void;
}

export function CaseraStorefrontHeader({
  storeTitle,
  slug,
  zoneLabel,
  address,
  schedule,
  description,
  isCertified,
  productCount = 0,
  coverImage,
  shareUrl,
  copiedLink,
  onCopyLink,
  availableCategories,
  selectedCategory,
  onSelectCategory,
}: CaseraStorefrontHeaderProps) {
  return (
    <>
      <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-altiplano">
        {coverImage ? (
          <img
            src={coverImage}
            alt={storeTitle}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.1]"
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
          </svg>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-carbon/65 to-transparent"
        />

        <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full bg-carbon/55 hover:bg-carbon/75 backdrop-blur-sm border border-white/20 text-white text-[13px] font-medium transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Mercado</span>
          </Link>

          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full bg-carbon/55 hover:bg-carbon/75 backdrop-blur-sm border border-white/20 text-white text-[13px] font-medium transition-colors duration-state-change"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span>{copiedLink ? "Enlace copiado" : "Copiar enlace"}</span>
          </button>
        </div>
      </div>

      <section
        aria-label={storeTitle}
        className="relative z-10 -mt-6 rounded-t-[28px] bg-white dark:bg-[#1A2C21] border-x border-t border-arena dark:border-altiplano px-4 pt-5 pb-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="font-brand text-headline-lg eco-text leading-tight text-balance">
              {storeTitle}
            </h1>
            <p className="text-body-sm eco-text-muted flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-terracota shrink-0" strokeWidth={2} />
                <span>
                  {zoneLabel}
                  {address ? ` · ${address}` : ""}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full eco-inset text-[13px] eco-text-altiplano">
                <Globe className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>/puesto/{slug}</span>
              </span>
            </p>
          </div>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Compartir puesto por WhatsApp"
            className="w-10 h-10 rounded-full eco-alert-success flex items-center justify-center shrink-0 hover:opacity-90 transition"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13px] font-medium">
          <span className="inline-flex items-center gap-1.5 eco-text-altiplano border-b-2 border-altiplano pb-1">
            {isCertified ? (
              <>
                <Award className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
                <span>Casera Certificada</span>
              </>
            ) : (
              <>
                <Store className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>Puesto verificado</span>
              </>
            )}
          </span>

          <span className="inline-flex items-center gap-1.5 eco-text-altiplano border-b-2 border-altiplano pb-1">
            <Clock className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>{schedule || "Abierto hoy"}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 eco-text-altiplano border-b-2 border-altiplano pb-1 tabular-nums">
            <Package className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>
              {productCount} {productCount === 1 ? "producto" : "productos"}
            </span>
          </span>
        </div>

        {description && (
          <p className="text-body-md eco-text-muted leading-relaxed">
            {description}
          </p>
        )}

        {availableCategories.length > 1 && (
          <nav
            aria-label="Categorías del puesto"
            className="rounded-2xl bg-soft-moss dark:bg-[#1E3827] p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCategory(cat.key)}
                  className={`shrink-0 px-3.5 min-h-[36px] rounded-xl text-[13px] transition-colors duration-state-change ${
                    active
                      ? "bg-white dark:bg-[#1A2C21] font-brand font-bold eco-text-altiplano shadow-card-soft"
                      : "font-medium eco-text-muted hover:eco-text"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>
        )}
      </section>
    </>
  );
}
