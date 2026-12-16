"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  HeartHandshake,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Store,
  X,
} from "lucide-react";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { markFirstOrderCompleted } from "@/app/lib/cartStorage";
import {
  ECODOHMI_COPY,
  formatBs,
  formatOrderCode,
  sanitizeUserError,
} from "@/app/lib/friendlyCopy";
import {
  buildWhatsAppCheckoutUrl,
  normalizeBolivianPhone,
  sanitizeLocalPhoneInput,
} from "@/app/lib/phone";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order, Product, User } from "@/app/types/ecodohmi";

interface SolidarityMealModalProps {
  open: boolean;
  products: Product[];
  buyer: User | null;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export function SolidarityMealModal({
  open,
  products,
  buyer,
  onClose,
  onOrderCreated,
}: SolidarityMealModalProps) {
  const solidarityCatalog = useMemo(() => {
    const meals = products.filter(
      (p) => p.category === "Comida" || p.category === "Panadería"
    );
    return meals.length > 0 ? meals : products;
  }, [products]);

  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedId(solidarityCatalog[0]?.id || "");
    setQuantity(1);
    setBuyerName(buyer?.name || "");
    setPhoneDigits(sanitizeLocalPhoneInput(buyer?.phone || ""));
    setNote("");
    setError(null);
  }, [open, solidarityCatalog, buyer]);

  if (!open) return null;

  const selectedProduct =
    solidarityCatalog.find((p) => p.id === selectedId) || solidarityCatalog[0];
  const totalBs = selectedProduct ? Math.round(selectedProduct.priceBs * quantity) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedProduct) {
      setError("No hay platos disponibles en este momento.");
      return;
    }
    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!buyerName.trim()) {
      setError("Escribe tu nombre para la Casera.");
      return;
    }
    if (!normalizedPhone) {
      setError("Ingresa tu WhatsApp de 8 dígitos.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_store_order",
          productId: selectedProduct.id,
          quantity,
          fulfillmentType: "pickup",
          paymentMethod: "casera_qr_direct",
          isSolidarityMeal: true,
          solidarityExtraBs: 0,
          specialNotes:
            note.trim() || "Plato solidario pendiente para compartir en el puesto.",
          buyerName: buyerName.trim(),
          buyerPhone: normalizedPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(sanitizeUserError(data.error));
        return;
      }

      const created = data.order as Order;
      markFirstOrderCompleted();
      const waUrl = buildWhatsAppCheckoutUrl({
        orderCode: formatOrderCode(created.orderCode),
        orderType: "store_order",
        productName: created.productName,
        quantity: created.quantity,
        productSubtotalBs: created.productSubtotalBs,
        deliveryFeeBs: 0,
        fulfillmentType: "pickup",
        isSolidarityMeal: true,
        sellerName: created.sellerName,
        originZoneId: created.originZoneId,
        pickupAddress: created.pickupAddress,
        buyerName: created.buyerName,
        buyerPhone: created.buyerPhone,
        specialNotes: created.specialNotes,
        securityPin: created.pickupPin,
      });

      onOrderCreated(created);
      onClose();
      window.open(waUrl, "_blank", "noopener,noreferrer");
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
      aria-label="Invitar plato solidario"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card flex flex-col max-h-[92vh] overflow-hidden"
      >
        <div className="p-5 pb-3 border-b border-arena flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota">
              <HeartHandshake className="w-4 h-4" strokeWidth={2} />
              <span>Plato Solidario · El Alto</span>
            </span>
            <h2 className="font-brand text-xl font-extrabold eco-text leading-snug">
              Invita un plato directo al puesto
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          <div className="rounded-xl eco-alert-success p-3 text-[13px] leading-relaxed">
            {ECODOHMI_COPY.solidarityNote} La Casera deja el plato listo en su puesto para quien lo necesite y el marcador comunitario suma inmediatamente.
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="solidarity-product-select"
              className="block text-[13px] font-medium eco-text"
            >
              Elige plato y Casera aliada *
            </label>
            <select
              id="solidarity-product-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
            >
              {solidarityCatalog.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name} · {formatBs(prod.priceBs)} ({prod.sellerName})
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="rounded-2xl eco-inset p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[13px] font-medium eco-text-altiplano">
                  <Store className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span className="truncate">{selectedProduct.sellerName}</span>
                </span>
                <p className="text-[13px] eco-text-muted">
                  {getZoneName(selectedProduct.sellerZoneId)}
                </p>
                <strong className="font-brand text-xl font-extrabold eco-text-terracota tabular-nums block mt-0.5">
                  {formatBs(totalBs)}
                </strong>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir platos"
                  className="w-10 h-10 rounded-xl eco-btn-ghost flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" strokeWidth={2} />
                </button>
                <span className="w-7 text-center font-brand text-lg font-extrabold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Aumentar platos"
                  className="w-10 h-10 rounded-xl eco-btn-ghost flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {selectedProduct?.sellerPersonalQrUrl && (
            <div className="rounded-2xl eco-inset p-3 text-center space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
                <QrCode className="w-4 h-4" strokeWidth={2} />
                <span>QR personal de {selectedProduct.sellerName}</span>
              </span>
              <img
                src={selectedProduct.sellerPersonalQrUrl}
                alt="QR personal de la Casera"
                className="w-32 h-32 object-contain mx-auto rounded-xl bg-white p-1 border border-arena"
              />
            </div>
          )}

          <div className="space-y-3">
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Tu nombre *"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
            <BolivianPhoneField
              id="solidarity-buyer-phone"
              label="Tu WhatsApp (8 dígitos)"
              value={phoneDigits}
              onChange={setPhoneDigits}
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Dedicatoria o nota para la Casera (opcional)"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
          </div>
        </div>

        <div className="p-4 border-t border-arena bg-white dark:bg-[#1A2C21]">
          <button
            type="submit"
            disabled={submitting || !selectedProduct}
            className="w-full min-h-[52px] px-4 py-3 rounded-xl eco-btn-cta font-brand text-[16px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>
              {submitting
                ? "Registrando plato..."
                : `Confirmar ${quantity} ${quantity === 1 ? "plato solidario" : "platos solidarios"} (${formatBs(totalBs)})`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
