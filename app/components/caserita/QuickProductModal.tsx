"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, X } from "lucide-react";
import { formatBs, sanitizeUserError } from "@/app/lib/friendlyCopy";
import { compressImageToWebP } from "@/app/lib/imageCompressor";
import { Product, ProductCategory } from "@/app/types/ecodohmi";

const CATEGORIES: ProductCategory[] = [
  "Comida",
  "Panadería",
  "Abarrotes",
  "Frescos",
  "Servicios",
];

interface QuickProductModalProps {
  open: boolean;
  editingProduct: Product | null;
  storeName: string;
  onClose: () => void;
  onSaved: (products: Product[]) => void;
}

export function QuickProductModal({
  open,
  editingProduct,
  storeName,
  onClose,
  onSaved,
}: QuickProductModalProps) {
  const [name, setName] = useState("");
  const [priceBs, setPriceBs] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Comida");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [compressedKb, setCompressedKb] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setPriceBs(String(editingProduct.priceBs));
      setCategory(editingProduct.category);
      setDescription(editingProduct.description || "");
      setImageUrl(editingProduct.imageUrl);
    } else {
      setName("");
      setPriceBs("");
      setCategory("Comida");
      setDescription("");
      setImageUrl("");
    }
    setCompressedKb(null);
    setError(null);
  }, [open, editingProduct]);

  if (!open) return null;

  const handleSelectFile = async (file: File) => {
    setError(null);
    try {
      setUploading(true);
      const compressed = await compressImageToWebP(file);
      const kb = Math.max(1, Math.round(compressed.sizeBytes / 1024));
      setCompressedKb(kb);

      const res = await fetch("/api/storage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bucket: "product-images",
          dataUrl: compressed.dataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.publicUrl) {
        setError(sanitizeUserError(data.error));
        return;
      }
      setImageUrl(data.publicUrl);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numPrice = Number(priceBs);
    if (!imageUrl) {
      setError("Sube una foto real de tu producto.");
      return;
    }
    if (!name.trim() || !Number.isFinite(numPrice) || numPrice <= 0) {
      setError("Completa el nombre y un precio en Bs mayor a 0.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/products", {
        method: editingProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingProduct ? { id: editingProduct.id } : {}),
          name: name.trim(),
          priceBs: numPrice,
          category,
          description: description.trim(),
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(sanitizeUserError(data.error));
        return;
      }
      onSaved(Array.isArray(data.products) ? data.products : []);
      onClose();
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? "Editar producto" : "Subir producto"}
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card p-5 space-y-4 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[13px] font-medium eco-text-altiplano block">
              {storeName} · 0% comisión
            </span>
            <h3 className="font-brand text-xl font-extrabold eco-text">
              {editingProduct ? "Editar producto" : "Subir producto (3 pasos)"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>{error}</span>
          </div>
        )}

        <label className="block rounded-2xl border-2 border-dashed border-arena eco-inset p-4 text-center cursor-pointer">
          {imageUrl ? (
            <div className="space-y-2">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-arena">
                <img
                  src={imageUrl}
                  alt="Vista previa"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota">
                <Camera className="w-4 h-4" strokeWidth={2} />
                <span>Toca para cambiar la foto</span>
              </span>
              {compressedKb !== null && (
                <span className="inline-flex items-center justify-center gap-1 text-[13px] eco-text-altiplano tabular-nums block">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                  <span>Foto WebP lista ({compressedKb} KB · Modo Megas 3G)</span>
                </span>
              )}
            </div>
          ) : (
            <div className="py-4 space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-arena flex items-center justify-center eco-text-altiplano">
                <Camera className="w-6 h-6" strokeWidth={2} />
              </div>
              <span className="text-[14px] font-medium eco-text-terracota block">
                {uploading ? "Comprimiendo a ≤ 40 KB..." : "1. Toca para tomar o elegir foto"}
              </span>
              <span className="text-[13px] eco-text-muted block">
                Se comprime automáticamente a WebP liviano para ahorrar megas.
              </span>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleSelectFile(f);
            }}
          />
        </label>

        <div className="space-y-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="2. Nombre del producto (ej. Almuerzo casero) *"
            className="w-full min-h-[48px] px-3.5 rounded-xl eco-input text-[14px]"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="w-full min-h-[48px] px-3.5 rounded-xl eco-input text-[14px] font-medium"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Categoría: {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          <input
            type="number"
            min={1}
            step={1}
            required
            value={priceBs}
            onChange={(e) => setPriceBs(e.target.value)}
            placeholder="3. Precio en Bolivianos (Bs) *"
            className="w-full min-h-[48px] px-3.5 rounded-xl eco-input text-[16px] font-brand font-bold tabular-nums"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción breve (opcional)"
            className="w-full min-h-[48px] px-3.5 rounded-xl eco-input text-[14px]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full min-h-[52px] rounded-xl eco-btn-cta font-brand text-[16px] font-bold tabular-nums disabled:opacity-60"
        >
          {submitting
            ? "Publicando..."
            : priceBs
            ? `Publicar a ${formatBs(priceBs)}`
            : "Publicar producto"}
        </button>
      </form>
    </div>
  );
}
