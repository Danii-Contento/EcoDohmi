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
import { OrderQrSummaryBox } from "@/app/components/OrderQrSummaryBox";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { SolidarityExtraSelector } from "@/app/components/solidarity/SolidarityExtraSelector";
import { markFirstOrderCompleted } from "@/app/lib/cartStorage";
import { ENABLE_DELIVERY_MODE } from "@/app/lib/featureFlags";
import {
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
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(
    ENABLE_DELIVERY_MODE ? "delivery" : "pickup"
  );
  const [destinationZoneId, setDestinationZoneId] = useState(
    DEFAULT_EL_ALTO_ZONE_ID
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [wantDonateExtra, setWantDonateExtra] = useState(false);
  const [solidarityExtraBs, setSolidarityExtraBs] = useState<number>(2);
  const [buyerName, setBuyerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setFulfillmentType(ENABLE_DELIVERY_MODE ? "delivery" : "pickup");
    setDestinationZoneId(
      buyer?.zoneId || product.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID
    );
    setDeliveryAddress(buyer?.deliveryAddress || buyer?.address || "");
    setSpecialNotes("");
    setWantDonateExtra(false);
    setSolidarityExtraBs(2);
    setBuyerName(buyer?.name || "");
    setPhoneDigits(sanitizeLocalPhoneInput(buyer?.phone || ""));
    setError(null);
  }, [product, buyer]);

  if (!product) return null;

  const originZoneId = product.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const effectiveFulfillment: FulfillmentType = ENABLE_DELIVERY_MODE
    ? fulfillmentType
    : "pickup";
  const quote = calculateElAltoDeliveryFee(
    originZoneId,
    destinationZoneId,
    effectiveFulfillment
  );
  const deliveryFeeBs = quote.feeBs;
  const productSubtotalBs = Math.round(product.priceBs * quantity);
  const appliedExtraBs = wantDonateExtra ? solidarityExtraBs : 0;
  const isPickup = effectiveFulfillment === "pickup";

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
          fulfillmentType: effectiveFulfillment,
          destinationZoneId: isPickup ? originZoneId : destinationZoneId,
          deliveryAddress: isPickup
            ? product.sellerAddress || getZoneName(originZoneId)
            : deliveryAddress.trim(),
          paymentMethod: "casera_qr_direct",
          solidarityExtraBs: appliedExtraBs,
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
      markFirstOrderCompleted();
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
        solidarityExtraBs: created.solidarityExtraBs,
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
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-page border border-arena dark:border-altiplano shadow-card-lift flex flex-col max-h-[92vh] overflow-hidden"
      >
        <div className="relative overflow-hidden bg-altiplano text-crema px-4 py-3.5 shrink-0">
          <svg className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.08]" viewBox="0 0 390 64" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M95 62 C95 22, 138 6, 195 6 C252 6, 295 22, 295 62" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[13px] font-medium text-crema/90 block truncate">{product.sellerName} · {getZoneName(originZoneId)}</span>
              <h2 className="font-brand text-headline-md text-white leading-snug text-balance">{product.name}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white shrink-0 transition-colors duration-state-change">
              <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-2xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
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
          <div className="rounded-2xl eco-card px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="text-body-sm eco-text-muted block">Cantidad</span>
              <strong className="font-brand text-headline-lg eco-text tabular-nums">
                {formatBs(productSubtotalBs)}
              </strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="w-10 h-10 rounded-full eco-btn-ghost flex items-center justify-center transition-colors duration-state-change"
              >
                <Minus className="w-4 h-4" strokeWidth={2} />
              </button>
              <span className="w-8 text-center font-brand text-headline-md eco-text tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Aumentar cantidad"
                className="w-10 h-10 rounded-full eco-btn-ghost flex items-center justify-center transition-colors duration-state-change"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Destino en envío vs referencia del puesto en pickup */}
          {isPickup ? (
            <div className="rounded-2xl eco-card-altiplano p-4 space-y-1">
              <span className="inline-flex items-center gap-1.5 text-body-sm eco-text-altiplano">
                <Store className="w-4 h-4" strokeWidth={2} />
                <span>Puesto de recojo sin hacer fila</span>
              </span>
              <p className="font-brand text-title-sm eco-text">
                {product.sellerName} · {getZoneName(originZoneId)}
              </p>
              {product.sellerAddress && (
                <p className="text-body-sm eco-text-muted">
                  Referencia: {product.sellerAddress}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl eco-card p-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="order-zone-select" className="text-body-sm eco-text-muted">Tu zona en El Alto</label>
                <select id="order-zone-select" value={destinationZoneId} onChange={(e) => setDestinationZoneId(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl eco-input text-body-md font-medium">
                  {EL_ALTO_ZONES.map((z) => (
                    <option key={z.id} value={z.id}>{z.name} ({z.district})</option>
                  ))}
                </select>
              </div>
              <p className="text-body-sm eco-text-altiplano flex items-center gap-1.5 tabular-nums">
                <MapPin className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
                <span>{quote.originName} → {quote.destinationName}: {quote.tierLabel} ({formatBs(quote.feeBs)})</span>
              </p>
              <div className="flex flex-col gap-1">
                <label htmlFor="order-delivery-address" className="text-body-sm eco-text-muted">Referencia para el Eco-Rider</label>
                <input id="order-delivery-address" type="text" required value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Referencia textual (calle, esquina, color puerta) *" className="w-full min-h-[46px] px-3 rounded-xl eco-input text-body-md" />
              </div>
            </div>
          )}

          {/* QR personal de la casera si existe */}
          {product.sellerPersonalQrUrl && (
            <div className="rounded-2xl eco-card p-3.5 text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 text-body-sm eco-text-altiplano">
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
          <div className="rounded-2xl eco-card p-4 space-y-3">
            <h3 className="font-brand text-title-sm eco-text">
              Tus datos para la Casera
            </h3>
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Tu nombre *"
              className="w-full min-h-[46px] px-3 rounded-xl eco-input text-body-md"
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
              className="w-full min-h-[46px] px-3 rounded-xl eco-input text-body-md"
            />
          </div>

          <SolidarityExtraSelector
            sellerName={product.sellerName}
            enabled={wantDonateExtra}
            amountBs={solidarityExtraBs}
            onToggle={setWantDonateExtra}
            onSelectAmount={setSolidarityExtraBs}
          />

          <OrderQrSummaryBox
            isPickup={isPickup}
            productSubtotalBs={productSubtotalBs}
            deliveryFeeBs={deliveryFeeBs}
            solidarityExtraBs={appliedExtraBs}
          />
        </div>

        <div className="px-4 py-3 border-t border-arena dark:border-altiplano eco-page shrink-0">
          <button type="submit" disabled={isSubmitting} className="w-full min-h-[52px] px-5 py-3.5 rounded-xl eco-btn-cta font-brand text-[15px] font-bold flex items-center justify-center gap-2 shadow-card-soft active:scale-[0.98] transition duration-state-change disabled:opacity-60">
            <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{isSubmitting ? "Confirmando pedido..." : "Pedir ahora por WhatsApp"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
