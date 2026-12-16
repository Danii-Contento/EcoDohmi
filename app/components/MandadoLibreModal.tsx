"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Bike, MessageCircle, X } from "lucide-react";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { formatBs, formatOrderCode, sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  buildWhatsAppCheckoutUrl,
  normalizeBolivianPhone,
  sanitizeLocalPhoneInput,
} from "@/app/lib/phone";
import {
  calculateMandadoLibreFee,
  DEFAULT_EL_ALTO_ZONE_ID,
  EL_ALTO_ZONES,
} from "@/app/lib/zonesElAlto";
import { Order, User } from "@/app/types/ecodohmi";

interface MandadoLibreModalProps {
  open: boolean;
  buyer: User | null;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export function MandadoLibreModal({
  open,
  buyer,
  onClose,
  onOrderCreated,
}: MandadoLibreModalProps) {
  const [originZoneId, setOriginZoneId] = useState(DEFAULT_EL_ALTO_ZONE_ID);
  const [destinationZoneId, setDestinationZoneId] = useState("villa-dolores-ceja");
  const [whatToCarry, setWhatToCarry] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [referenceCapBs, setReferenceCapBs] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setOriginZoneId(buyer?.zoneId || DEFAULT_EL_ALTO_ZONE_ID);
    setDeliveryAddress(buyer?.deliveryAddress || buyer?.address || "");
    setBuyerName(buyer?.name || "");
    setPhoneDigits(sanitizeLocalPhoneInput(buyer?.phone || ""));
    setError(null);
  }, [open, buyer]);

  if (!open) return null;

  const quote = calculateMandadoLibreFee(originZoneId, destinationZoneId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!whatToCarry.trim()) {
      setError("Describe qué necesitas llevar o recoger.");
      return;
    }
    if (!buyerName.trim() || !normalizedPhone) {
      setError("Completa tu nombre y tu WhatsApp de 8 dígitos.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_mandado_libre",
          originZoneId,
          destinationZoneId,
          whatToCarry: whatToCarry.trim(),
          pickupAddress: pickupAddress.trim(),
          deliveryAddress: deliveryAddress.trim(),
          referenceCapBs: Number(referenceCapBs || 0),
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
      const waUrl = buildWhatsAppCheckoutUrl({
        orderCode: formatOrderCode(created.orderCode),
        orderType: "mandado_libre",
        productName: created.productName,
        productSubtotalBs: 0,
        deliveryFeeBs: created.deliveryFeeBs,
        referenceCapBs: created.referenceCapBs,
        fulfillmentType: "delivery",
        paymentMethod: "casera_qr_direct",
        originZoneId: created.originZoneId,
        destinationZoneId: created.destinationZoneId,
        pickupAddress: created.pickupAddress,
        deliveryAddress: created.deliveryAddress,
        buyerName: created.buyerName,
        buyerPhone: created.buyerPhone,
        securityPin: created.deliveryPin,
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
      aria-label="Solicitar Mandado Libre"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card flex flex-col max-h-[92vh] overflow-hidden"
      >
        <div className="p-5 pb-3 border-b border-arena flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota">
              <Bike className="w-4 h-4" strokeWidth={2} />
              <span>Mandado Libre · El Alto</span>
            </span>
            <h2 className="font-brand text-xl font-extrabold eco-text">
              Llevamos lo que necesites
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Mandado Libre"
            className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="mnd-origin" className="block text-[13px] font-medium eco-text">
                Zona origen *
              </label>
              <select
                id="mnd-origin"
                value={originZoneId}
                onChange={(e) => setOriginZoneId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
              >
                {EL_ALTO_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="mnd-dest" className="block text-[13px] font-medium eco-text">
                Zona destino *
              </label>
              <select
                id="mnd-dest"
                value={destinationZoneId}
                onChange={(e) => setDestinationZoneId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
              >
                {EL_ALTO_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl eco-card-terracota p-3.5 flex items-center justify-between text-[14px] font-medium">
            <span>Tarifa {quote.tierLabel}:</span>
            <span className="font-brand text-xl font-extrabold eco-text-terracota tabular-nums">
              {formatBs(quote.feeBs)}
            </span>
          </div>

          <div className="space-y-1">
            <label htmlFor="mnd-what" className="block text-[13px] font-medium eco-text">
              ¿Qué debemos llevar o comprar? *
            </label>
            <textarea
              id="mnd-what"
              rows={2}
              required
              value={whatToCarry}
              onChange={(e) => setWhatToCarry(e.target.value)}
              placeholder="Ej. Recoger documentos o comprar pan y leche en la feria"
              className="w-full p-3 rounded-xl eco-input text-[14px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Referencia recojo (calle/esquina)"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Referencia entrega *"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="mnd-cap" className="block text-[13px] font-medium eco-text">
              Tope referencial en Bs (opcional)
            </label>
            <input
              id="mnd-cap"
              type="number"
              min={0}
              max={500}
              value={referenceCapBs}
              onChange={(e) => setReferenceCapBs(e.target.value)}
              placeholder="Ej. 50"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] tabular-nums"
            />
          </div>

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
              id="mnd-phone"
              label="Tu WhatsApp (8 dígitos)"
              value={phoneDigits}
              onChange={setPhoneDigits}
            />
          </div>
        </div>

        <div className="p-4 border-t border-arena bg-white dark:bg-[#1A2C21]">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[52px] px-4 py-3 rounded-xl eco-btn-cta font-brand text-[16px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="tabular-nums">
              {isSubmitting
                ? "Registrando mandado..."
                : `Confirmar Mandado (${formatBs(quote.feeBs)})`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
