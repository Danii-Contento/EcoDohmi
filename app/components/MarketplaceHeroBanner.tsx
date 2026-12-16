"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bike,
  Clock,
  MapPin,
  Store,
  User as UserIcon,
} from "lucide-react";
import { OmegaArcsBackdrop } from "@/app/components/OmegaArcsBackdrop";
import { ENABLE_DELIVERY_MODE } from "@/app/lib/featureFlags";
import { ECODOHMI_COPY } from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Product, User } from "@/app/types/ecodohmi";

interface MarketplaceHeroBannerProps {
  caseraSlug: string;
  featuredCasera: User | null;
  products: Product[];
  buyer: User | null;
  onOpenAuth: () => void;
  onOpenMandado: () => void;
}

export function MarketplaceHeroBanner({
  caseraSlug,
  featuredCasera,
  products,
  buyer,
  onOpenAuth,
  onOpenMandado,
}: MarketplaceHeroBannerProps) {
  if (caseraSlug) {
    return (
      <section
        aria-label="Vitrina de la Casera"
        className="relative overflow-hidden rounded-2xl eco-card-altiplano p-4 sm:p-5 space-y-3.5"
      >
        <OmegaArcsBackdrop className="absolute -right-8 -bottom-8 w-44 h-32" />

        <div className="relative flex items-start gap-3.5">
          {featuredCasera?.avatarUrl ? (
            <img
              src={featuredCasera.avatarUrl}
              alt={featuredCasera.storeName || featuredCasera.name}
              className="w-16 h-16 rounded-2xl object-cover border border-arena shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano shrink-0">
              <Store className="w-8 h-8" strokeWidth={2} />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full eco-alert-success text-[13px] font-medium">
                {ECODOHMI_COPY.zeroCommission}
              </span>
              {featuredCasera?.isCertifiedCasera && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-terracota text-white text-[13px] font-medium">
                  <Award className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{ECODOHMI_COPY.certifiedBadge}</span>
                </span>
              )}
            </div>

            <h1 className="font-brand text-2xl font-extrabold eco-text leading-tight">
              {featuredCasera?.storeName ||
                featuredCasera?.name ||
                products[0]?.sellerName ||
                "Tienda de Casera"}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] eco-text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
                <span>
                  {getZoneName(featuredCasera?.zoneId || products[0]?.sellerZoneId)}
                  {featuredCasera?.address ? ` · ${featuredCasera.address}` : ""}
                </span>
              </span>
              {featuredCasera?.schedule && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} />
                  <span>{featuredCasera.schedule}</span>
                </span>
              )}
            </div>

            {featuredCasera?.storeDescription && (
              <p className="text-[14px] eco-text-muted leading-relaxed">
                {featuredCasera.storeDescription}
              </p>
            )}
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-arena">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium eco-text-altiplano hover:underline"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            <span>Ver todas las Caseras</span>
          </Link>
          <span className="text-[13px] eco-text-muted tabular-nums">
            {products.length} {products.length === 1 ? "producto" : "productos"}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-2xl eco-card p-4 sm:p-5 space-y-4">
      <OmegaArcsBackdrop className="absolute -right-10 -top-6 w-48 h-32" />

      <div className="relative flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <span className="text-[13px] font-medium eco-text-altiplano block">
            El Alto · {ECODOHMI_COPY.zeroCommission}
          </span>
          <h1 className="font-brand text-2xl font-extrabold eco-text leading-tight">
            Mercado del Barrio
          </h1>
        </div>

        {buyer ? (
          <Link
            href="/perfil-usuario"
            className="px-3.5 min-h-[42px] rounded-xl eco-inset text-[13px] font-medium inline-flex items-center gap-1.5 tabular-nums"
          >
            <UserIcon className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>{buyer.name.split(" ")[0]}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3.5 min-h-[44px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
          >
            <UserIcon className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>Ingresar con cuenta</span>
          </button>
        )}
      </div>

      {ENABLE_DELIVERY_MODE ? (
        <button
          type="button"
          onClick={onOpenMandado}
          className="relative w-full rounded-2xl eco-card-terracota p-3.5 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-terracota text-white flex items-center justify-center shrink-0">
              <Bike className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <strong className="font-brand text-[16px] font-bold eco-text block">
                ¿Necesitas un Mandado Libre?
              </strong>
              <span className="text-[13px] eco-text-muted block tabular-nums">
                Movilidad sin emisiones (moto eléctrica / bici) · Bs 11–12
              </span>
            </div>
          </div>
          <span className="px-3 min-h-[38px] rounded-xl bg-terracota text-white text-[13px] font-medium inline-flex items-center gap-1 shrink-0">
            <span>Pedir</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </span>
        </button>
      ) : (
        <div className="relative rounded-2xl eco-card-terracota p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracota text-white flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" strokeWidth={2} />
          </div>
          <p className="text-[13px] eco-text leading-snug">
            <strong className="font-brand font-bold">Recoger en puesto activo (Bs 0):</strong>{" "}
            elige tu plato, paga directo al QR de la Casera sin registro y pasa a recoger sin fila.
          </p>
        </div>
      )}
    </section>
  );
}
