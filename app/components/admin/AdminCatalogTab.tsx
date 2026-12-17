"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Ban,
  Camera,
  CheckCircle2,
  ExternalLink,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { compressImageToWebP } from "@/app/lib/imageCompressor";
import { MARKETPLACE_CATEGORIES } from "@/app/lib/marketplaceFilters";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Product, ProductCategory, User } from "@/app/types/ecodohmi";

interface AdminCatalogTabProps {
  merchants: User[];
  products: Product[];
  busyKey: string | null;
  onCreateProduct: (payload: {
    sellerId: string;
    name: string;
    priceBs: number;
    category: ProductCategory;
    description: string;
    imageUrl?: string;
  }) => Promise<boolean>;
  onDeleteProduct: (productId: string) => void;
  onDeleteStore: (merchantId: string) => void;
  onToggleStoreOpen: (merchantId: string, isOpen: boolean) => void;
  onToggleStoreCertified: (merchantId: string, certified: boolean) => void;
  onToggleBlockUser: (userId: string, blocked: boolean) => void;
}

const PRODUCT_CATEGORIES = MARKETPLACE_CATEGORIES.filter(
  (c) => c.key !== "all"
) as ReadonlyArray<{ key: ProductCategory; label: string }>;

export function AdminCatalogTab({
  merchants,
  products,
  busyKey,
  onCreateProduct,
  onDeleteProduct,
  onDeleteStore,
  onToggleStoreOpen,
  onToggleStoreCertified,
  onToggleBlockUser,
}: AdminCatalogTabProps) {
  const [sellerId, setSellerId] = useState(merchants[0]?.id || "");
  const [name, setName] = useState("");
  const [priceBs, setPriceBs] = useState("15");
  const [category, setCategory] = useState<ProductCategory>("Comida");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [confirmStoreId, setConfirmStoreId] = useState<string | null>(null);

  const effectiveSellerId =
    merchants.some((m) => m.id === sellerId) ? sellerId : merchants[0]?.id || "";

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCompressing(true);
      const res = await compressImageToWebP(file);
      setImageUrl(res.dataUrl);
    } finally {
      setCompressing(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateProduct({
      sellerId: effectiveSellerId,
      name,
      priceBs: Number(priceBs),
      category,
      description,
      imageUrl: imageUrl || undefined,
    });
    if (ok) {
      setName("");
      setPriceBs("15");
      setDescription("");
      setImageUrl("");
    }
  };

  return (
    <div className="space-y-4">
      {/* Formulario maestro: Añadir producto a cualquier Casera */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl eco-card-altiplano p-4 sm:p-5 space-y-3"
      >
        <h2 className="font-brand text-headline-md eco-text inline-flex items-center gap-2">
          <Plus className="w-5 h-5 text-terracota" strokeWidth={2} />
          <span>Añadir producto a un puesto</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <select
            aria-label="Casera dueña del producto"
            value={effectiveSellerId}
            onChange={(e) => setSellerId(e.target.value)}
            className="min-h-[46px] px-3 rounded-xl eco-input text-body-md font-medium"
          >
            {merchants.length === 0 ? (
              <option value="">Sin puestos registrados</option>
            ) : (
              merchants.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.storeName || m.name} ({getZoneName(m.zoneId)})
                </option>
              ))
            )}
          </select>

          <select
            aria-label="Categoría del producto"
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="min-h-[46px] px-3 rounded-xl eco-input text-body-md font-medium"
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del producto *"
            className="sm:col-span-2 min-h-[46px] px-3 rounded-xl eco-input text-body-md"
          />
          <input
            type="number"
            min={1}
            step={1}
            required
            value={priceBs}
            onChange={(e) => setPriceBs(e.target.value)}
            placeholder="Precio Bs *"
            className="min-h-[46px] px-3 rounded-xl eco-input text-body-md tabular-nums"
          />
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción corta (opcional)"
          className="w-full min-h-[46px] px-3 rounded-xl eco-input text-body-md"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="min-h-[42px] px-3.5 rounded-full eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer">
            <Camera className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>
              {compressing
                ? "Comprimiendo..."
                : imageUrl
                ? "Foto WebP lista"
                : "Subir foto WebP (opcional)"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handlePhotoChange(e)}
              className="sr-only"
            />
          </label>

          <button
            type="submit"
            disabled={busyKey === "create_product" || !effectiveSellerId}
            className="min-h-[44px] px-5 rounded-full eco-btn-cta font-brand text-[14px] font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>
              {busyKey === "create_product" ? "Guardando..." : "Publicar producto"}
            </span>
          </button>
        </div>
      </form>

      {/* Puestos de Caseras */}
      <section aria-label="Control de puestos" className="rounded-2xl eco-card p-4 space-y-3">
        <h2 className="font-brand text-headline-md eco-text inline-flex items-center gap-2 tabular-nums">
          <Store className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
          <span>Puestos activos ({merchants.length})</span>
        </h2>

        <div className="space-y-2.5">
          {merchants.map((m) => {
            const isOpen = m.isOpen !== false;
            const isBlocked = Boolean(m.isBlocked);
            const confirmingDelete = confirmStoreId === m.id;
            return (
              <article
                key={m.id}
                className="rounded-2xl eco-inset p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-brand text-title-sm eco-text">
                        {m.storeName || m.name}
                      </h3>
                      {m.isCertifiedCasera && (
                        <span className="px-2 py-0.5 rounded-full eco-alert-success text-[13px] font-medium">
                          Certificada
                        </span>
                      )}
                      {isBlocked && (
                        <span className="px-2 py-0.5 rounded-full eco-alert-error text-[13px] font-bold">
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <p className="text-body-sm eco-text-muted">
                      {m.name} · {getZoneName(m.zoneId)} · {m.phone || "Sin teléfono"}
                    </p>
                  </div>

                  {m.slug && (
                    <Link
                      href={`/puesto/${encodeURIComponent(m.slug)}`}
                      target="_blank"
                      className="px-3 min-h-[34px] rounded-full eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1"
                    >
                      <span>Ver puesto</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyKey === `open-${m.id}`}
                    onClick={() => onToggleStoreOpen(m.id, !isOpen)}
                    className="px-3 min-h-[36px] rounded-full eco-btn-ghost text-[13px] font-medium"
                  >
                    {isOpen ? "Cerrar tienda" : "Abrir tienda"}
                  </button>

                  <button
                    type="button"
                    disabled={busyKey === `cert-${m.id}`}
                    onClick={() => onToggleStoreCertified(m.id, !m.isCertifiedCasera)}
                    className="px-3 min-h-[36px] rounded-full eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1"
                  >
                    <Award className="w-3.5 h-3.5 text-terracota" strokeWidth={2} />
                    <span>{m.isCertifiedCasera ? "Quitar insignia" : "Certificar"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyKey === `block-${m.id}`}
                    onClick={() => onToggleBlockUser(m.id, !isBlocked)}
                    className={`px-3 min-h-[36px] rounded-full text-[13px] font-medium inline-flex items-center gap-1 ${
                      isBlocked ? "eco-alert-success" : "eco-btn-danger"
                    }`}
                  >
                    {isBlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      <Ban className="w-3.5 h-3.5" strokeWidth={2} />
                    )}
                    <span>{isBlocked ? "Desbloquear" : "Bloquear"}</span>
                  </button>

                  {confirmingDelete ? (
                    <button
                      type="button"
                      disabled={busyKey === `delstore-${m.id}`}
                      onClick={() => {
                        setConfirmStoreId(null);
                        onDeleteStore(m.id);
                      }}
                      className="px-3 min-h-[36px] rounded-full bg-terracota text-white text-[13px] font-brand font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Confirmar eliminar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmStoreId(m.id)}
                      className="px-3 min-h-[36px] rounded-full eco-btn-ghost text-[13px] font-medium text-terracota inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Eliminar puesto</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Catálogo global de productos */}
      <section aria-label="Productos del mercado" className="rounded-2xl eco-card p-4 space-y-3">
        <h2 className="font-brand text-headline-md eco-text tabular-nums">
          Todos los productos ({products.length})
        </h2>

        <div className="space-y-2">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-xl eco-inset p-3 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-11 h-11 rounded-lg object-cover border border-arena shrink-0"
                />
                <div className="min-w-0">
                  <strong className="font-brand text-[14px] font-bold eco-text block truncate">
                    {p.name}
                  </strong>
                  <span className="text-[13px] eco-text-muted block truncate tabular-nums">
                    {p.sellerName} · {p.category} · {formatBs(p.priceBs)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={busyKey === `delprod-${p.id}`}
                onClick={() => onDeleteProduct(p.id)}
                className="px-3 min-h-[36px] rounded-full eco-btn-danger text-[13px] font-medium inline-flex items-center gap-1 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Eliminar</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
