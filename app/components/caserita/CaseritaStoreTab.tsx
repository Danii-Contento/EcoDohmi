"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Pencil,
  Plus,
  QrCode,
  Settings,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { OmegaArcsBackdrop } from "@/app/components/OmegaArcsBackdrop";
import { ECODOHMI_COPY, formatBs } from "@/app/lib/friendlyCopy";
import { buildWhatsAppShareStoreUrl } from "@/app/lib/phone";
import { getZoneName, slugifyStoreName } from "@/app/lib/zonesElAlto";
import { Product, User } from "@/app/types/ecodohmi";

interface CaseritaStoreTabProps {
  merchant: User;
  products: Product[];
  isLoadingData: boolean;
  isTogglingOpen: boolean;
  onToggleStoreOpen: () => void;
  onOpenConfig: () => void;
  onOpenCreateProduct: () => void;
  onOpenEditProduct: (item: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export function CaseritaStoreTab({
  merchant,
  products,
  isLoadingData,
  isTogglingOpen,
  onToggleStoreOpen,
  onOpenConfig,
  onOpenCreateProduct,
  onOpenEditProduct,
  onDeleteProduct,
}: CaseritaStoreTabProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const isStoreOpen = merchant.isOpen !== false;
  const storeName = merchant.storeName || merchant.name;
  const slug = merchant.slug || slugifyStoreName(storeName, merchant.id);
  const zoneName = getZoneName(merchant.zoneId);
  const originUrl =
    typeof window !== "undefined" ? window.location.origin : undefined;

  const shareWhatsAppUrl = buildWhatsAppShareStoreUrl({
    storeName,
    slug,
    zoneName,
    originUrl,
  });

  const relativeStorePath = `/marketplace?casera=${encodeURIComponent(slug)}`;

  const handleCopyStoreLink = async () => {
    try {
      const fullUrl = `${originUrl || ""}${relativeStorePath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Estado abierto/cerrado */}
      <section
        aria-label="Estado de la tienda"
        className="rounded-2xl eco-card-altiplano p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isStoreOpen ? "bg-altiplano" : "bg-terracota"
              }`}
              aria-hidden="true"
            />
            <h2 className="font-brand text-lg font-bold eco-text">
              {isStoreOpen ? "Tienda Abierta" : "Tienda Cerrada"}
            </h2>
            {merchant.isCertifiedCasera && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-terracota text-white text-[13px] font-medium">
                <Award className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{ECODOHMI_COPY.certifiedBadge}</span>
              </span>
            )}
          </div>
          <p className="text-[13px] eco-text-muted">
            {isStoreOpen
              ? `Visible en ${zoneName} con precios reales (0% comisión).`
              : "Oculta temporalmente mientras descansas."}
          </p>
        </div>

        <button
          type="button"
          disabled={isTogglingOpen}
          onClick={onToggleStoreOpen}
          className={`px-4 min-h-[48px] rounded-xl font-medium text-[14px] active:scale-95 transition disabled:opacity-60 ${
            isStoreOpen ? "eco-btn-danger" : "eco-btn-primary"
          }`}
        >
          {isTogglingOpen
            ? "Actualizando..."
            : isStoreOpen
            ? "Cerrar tienda"
            : "Abrir tienda"}
        </button>
      </section>

      {/* Compartir tienda digital — CTA destacado Terracota (#D96B27) */}
      <section
        aria-label="Compartir tienda digital"
        className="relative overflow-hidden rounded-2xl eco-card p-4 sm:p-5 space-y-3.5"
      >
        <OmegaArcsBackdrop className="absolute -right-10 -bottom-8 w-44 h-32" />

        <div className="relative space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full eco-alert-success text-[13px] font-medium">
            Vitrina Propia · Para tus clientes y Estados
          </span>
          <h3 className="font-brand text-lg font-bold eco-text">
            Comparte tu tienda digital en un toque
          </h3>
          <p className="text-[14px] eco-text-muted leading-relaxed">
            Tus clientes verán solo tus productos, tu zona y tus precios reales (0% comisión).
          </p>
        </div>

        <a
          href={shareWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative w-full min-h-[54px] px-4 py-3.5 rounded-xl eco-btn-cta font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Compartir mi tienda por WhatsApp</span>
        </a>

        <div className="relative grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyStoreLink()}
            className="min-h-[48px] px-3 rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
          >
            {copiedLink ? (
              <Check className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            ) : (
              <Copy className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            )}
            <span>{copiedLink ? "Enlace copiado" : "Copiar enlace"}</span>
          </button>

          <Link
            href={relativeStorePath}
            className="min-h-[48px] px-3 rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>Ver mi vitrina</span>
          </Link>
        </div>
      </section>

      {/* Cobro directo y configuración */}
      <section className="rounded-2xl eco-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <QrCode
            className="w-5 h-5 eco-text-altiplano shrink-0 mt-0.5"
            strokeWidth={2}
          />
          <div className="space-y-0.5 text-[13px]">
            <strong className="eco-text text-[14px] font-medium block">
              Pago único QR directo a tu puesto (cero deudas semanales)
            </strong>
            <span className="eco-text-muted block">
              {merchant.personalQrUrl
                ? "Tu QR personal está listo para pedidos con envío sin emisiones o recoger en tienda."
                : "Sube tu QR personal en Configuración para cobrar directo al instante."}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenConfig}
          className="px-3.5 min-h-[48px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
        >
          <Settings className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
          <span>Configurar puesto</span>
        </button>
      </section>

      {/* Subir producto + vista previa elegante de productos */}
      <section aria-label="Mis productos" className="space-y-3">
        <button
          type="button"
          onClick={onOpenCreateProduct}
          className="w-full min-h-[52px] py-3 px-5 rounded-xl eco-btn-primary font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Plus className="w-5 h-5" strokeWidth={2} />
          <span>Subir Producto (3 pasos · Modo Megas)</span>
        </button>

        <h2 className="font-brand text-xl font-extrabold eco-text tabular-nums">
          Mis Productos ({products.length})
        </h2>

        {isLoadingData && products.length === 0 ? (
          <div className="h-28 rounded-2xl eco-card animate-pulse" />
        ) : products.length === 0 ? (
          <div className="rounded-2xl eco-card p-6 text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano">
              <ShoppingBasket className="w-6 h-6" strokeWidth={2} />
            </div>
            <p className="text-[14px] font-medium eco-text">
              Todavía no subiste productos
            </p>
            <p className="text-[13px] eco-text-muted">
              Sube tu primera foto (se comprime a ≤ 40 KB), ponle nombre y precio en Bs.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl eco-card p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-20 h-16 rounded-xl object-cover border border-arena shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-brand text-[18px] font-extrabold eco-text-terracota tabular-nums block leading-tight">
                      {formatBs(item.priceBs)}
                    </span>
                    <h3 className="font-brand text-[15px] font-bold eco-text truncate">
                      {item.name}
                    </h3>
                    <span className="text-[13px] eco-text-muted block">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEditProduct(item)}
                    aria-label={`Editar ${item.name}`}
                    className="px-3 min-h-[48px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1"
                  >
                    <Pencil className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(item.id)}
                    aria-label={`Quitar ${item.name}`}
                    className="px-3 min-h-[48px] rounded-xl eco-btn-danger text-[13px] font-medium inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={2} />
                    <span className="hidden sm:inline">Quitar</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
