"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Store,
  X,
} from "lucide-react";
import { FulfillmentModeSelector } from "@/app/components/FulfillmentModeSelector";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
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
import {
  calculateElAltoDeliveryFee,
  DEFAULT_EL_ALTO_ZONE_ID,
  EL_ALTO_ZONES,
  getZoneName,
} from "@/app/lib/zonesElAlto";
import { FulfillmentType, Order, Product, User } from "@/app/types/ecodohmi";

interface QuickOrderModalProps {
  product: Product | null;
  buyer: User | null;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export function QuickOrderModal({
  product,
  buyer,
  onClose,
  onOrderCreated,
}: QuickOrderModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>("delivery");
  const [destinationZoneId, setDestinationZoneId] = useState(
    DEFAULT_EL_ALTO_ZONE_ID
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setFulfillmentType("delivery");
    setDestinationZoneId(
      buyer?.zoneId || product.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID
    );
    setDeliveryAddress(buyer?.deliveryAddress || buyer?.address || "");
    setSpecialNotes("");
    setBuyerName(buyer?.name || "");
    setPhoneDigits(sanitizeLocalPhoneInput(buyer?.phone || ""));
    setError(null);
  }, [product, buyer]);

  if (!product) return null;

  const originZoneId = product.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const quote = calculateElAltoDeliveryFee(
    originZoneId,
    destinationZoneId,
    fulfillmentType
  );
  const deliveryFeeBs = quote.feeBs;
  const productSubtotalBs = Math.round(product.priceBs * quantity);
  const totalUniqueQrBs = productSubtotalBs + deliveryFeeBs;
  const isPickup = fulfillmentType === "pickup";

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!buyerName.trim()) {
      setError("Escribe tu nombre para la Casera.");
      return;
    }
    if (!normalizedPhone) {
      setError("Ingresa tu WhatsApp de 8 dígitos.");
      return;
    }
    if (!isPickup && !deliveryAddress.trim()) {
      setError("Escribe una referencia clara de entrega.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_store_order",
          productId: product.id,
          quantity,
          fulfillmentType,
          destinationZoneId: isPickup ? originZoneId : destinationZoneId,
          deliveryAddress: isPickup
            ? product.sellerAddress || getZoneName(originZoneId)
            : deliveryAddress.trim(),
          paymentMethod: "casera_qr_direct",
          specialNotes: specialNotes.trim(),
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
      const securityPin =
        created.fulfillmentType === "pickup"
          ? created.pickupPin
          : created.deliveryPin;

      const waUrl = buildWhatsAppCheckoutUrl({
        orderCode: formatOrderCode(created.orderCode),
        orderType: "store_order",
        productName: created.productName,
        quantity: created.quantity,
        productSubtotalBs: created.productSubtotalBs,
        deliveryFeeBs: created.deliveryFeeBs,
        fulfillmentType: created.fulfillmentType,
        paymentMethod: created.paymentMethod,
        sellerName: created.sellerName,
        originZoneId: created.originZoneId,
        destinationZoneId: created.destinationZoneId,
        pickupAddress: created.pickupAddress,
        deliveryAddress: created.deliveryAddress,
        buyerName: created.buyerName,
        buyerPhone: created.buyerPhone,
        specialNotes: created.specialNotes,
        securityPin,
      });

      onOrderCreated(created);
      onClose();
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirmar pedido rápido"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleConfirm}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card flex flex-col max-h-[92vh] overflow-hidden"
      >
        <div className="p-5 pb-3 border-b border-arena flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[13px] font-medium eco-text-altiplano block">
              {product.sellerName} · {getZoneName(originZoneId)}
            </span>
            <h2 className="font-brand text-xl font-extrabold eco-text leading-snug">
              {product.name}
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

          <FulfillmentModeSelector
            value={fulfillmentType}
            deliveryFeeBs={
              calculateElAltoDeliveryFee(
                originZoneId,
                destinationZoneId,
                "delivery"
              ).feeBs
            }
            onChange={setFulfillmentType}
          />

          {/* Cantidad */}
          <div className="rounded-2xl eco-inset p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[13px] eco-text-muted block">Cantidad</span>
              <strong className="font-brand text-xl font-extrabold eco-text tabular-nums">
                {formatBs(productSubtotalBs)}
              </strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="w-11 h-11 rounded-xl eco-btn-ghost flex items-center justify-center"
              >
                <Minus className="w-4 h-4" strokeWidth={2} />
              </button>
              <span className="w-8 text-center font-brand text-lg font-extrabold eco-text tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Aumentar cantidad"
                className="w-11 h-11 rounded-xl eco-btn-ghost flex items-center justify-center"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Destino en envío vs referencia del puesto en pickup */}
          {isPickup ? (
            <div className="rounded-2xl eco-card-altiplano p-3.5 space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
                <Store className="w-4 h-4" strokeWidth={2} />
                <span>Puesto de recojo sin hacer fila</span>
              </span>
              <p className="font-brand text-[15px] font-bold eco-text">
                {product.sellerName} · {getZoneName(originZoneId)}
              </p>
              {product.sellerAddress && (
                <p className="text-[13px] eco-text-muted">
                  Referencia: {product.sellerAddress}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl eco-inset p-3.5">
              <select
                aria-label="Tu zona en El Alto"
                value={destinationZoneId}
                onChange={(e) => setDestinationZoneId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
              >
                {EL_ALTO_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} ({z.district})
                  </option>
                ))}
              </select>
              <p className="text-[13px] font-medium eco-text-altiplano flex items-center gap-1.5 tabular-nums">
                <MapPin className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
                <span>
                  {quote.originName} → {quote.destinationName}: {quote.tierLabel} (
                  {formatBs(quote.feeBs)})
                </span>
              </p>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Referencia textual (calle, esquina, color puerta) *"
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
              />
            </div>
          )}

          {/* QR personal de la casera si existe */}
          {product.sellerPersonalQrUrl && (
            <div className="rounded-2xl eco-inset p-3 text-center space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
                <QrCode className="w-4 h-4" strokeWidth={2} />
                <span>QR personal de {product.sellerName}</span>
              </span>
              <img
                src={product.sellerPersonalQrUrl}
                alt="QR personal de la Casera"
                className="w-36 h-36 object-contain mx-auto rounded-xl bg-white p-1 border border-arena"
              />
            </div>
          )}

          {/* Datos del vecino */}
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
              id="order-buyer-phone"
              label="Tu WhatsApp (8 dígitos)"
              value={phoneDigits}
              onChange={setPhoneDigits}
            />
            <input
              type="text"
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder="Nota opcional (ej. sin ají, paso en 15 min...)"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
          </div>

          {/* Desglose Pago Único QR */}
          <div className="rounded-2xl eco-inset p-4 text-[14px] space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="eco-text-muted">
                {isPickup ? "Productos:" : "Productos (100% Casera):"}
              </span>
              <strong className="font-brand font-bold tabular-nums">
                {formatBs(productSubtotalBs)}
              </strong>
            </div>

            <div className="flex justify-between gap-2">
              <span className="eco-text-muted">
                {isPickup ? "Recoger en tienda:" : "Envío sin emisiones:"}
              </span>
              <strong className="font-brand font-bold tabular-nums">
                {formatBs(deliveryFeeBs)}
              </strong>
            </div>

            <div className="flex justify-between gap-2 text-[15px] pt-2 border-t border-arena">
              <span className="font-medium eco-text">
                Total único al QR de la Casera:
              </span>
              <span className="font-brand font-extrabold eco-text-terracota tabular-nums shrink-0">
                {formatBs(totalUniqueQrBs)}
              </span>
            </div>

            <p className="text-[13px] eco-text-muted pt-1 leading-snug">
              {isPickup
                ? "Pagas el precio exacto del puesto al QR de tu casera y pasas a recoger sin hacer fila."
                : ECODOHMI_COPY.singleQrDeliveryNote}
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-arena bg-white dark:bg-[#1A2C21]">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[52px] px-4 py-3 rounded-xl eco-btn-cta font-brand text-[16px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>
              {isSubmitting ? "Confirmando pedido..." : "Pedir ahora por WhatsApp"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
