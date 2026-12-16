"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Check,
  Copy,
  HeartHandshake,
  KeyRound,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { PostOrderRegisterCard } from "@/app/components/PostOrderRegisterCard";
import {
  ECODOHMI_COPY,
  formatBs,
  formatOrderCode,
} from "@/app/lib/friendlyCopy";
import { buildWhatsAppCheckoutUrl } from "@/app/lib/phone";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order, User } from "@/app/types/ecodohmi";

interface OrderConfirmationCardProps {
  order: Order;
  buyer?: User | null;
  onBuyerRegistered?: (buyer: User) => void;
  onDismiss?: () => void;
}

export function OrderConfirmationCard({
  order,
  buyer,
  onBuyerRegistered,
  onDismiss,
}: OrderConfirmationCardProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [registeredHere, setRegisteredHere] = useState(false);

  const orderCode = formatOrderCode(order.orderCode || order.id);
  const isMandado = order.orderType === "mandado_libre";
  const isPickup = order.fulfillmentType === "pickup";
  const solidarityExtraBs = Number(order.solidarityExtraBs ?? 0);
  const totalQrBs =
    order.productSubtotalBs + (isPickup ? 0 : order.deliveryFeeBs) + solidarityExtraBs;
  const visiblePin = isPickup ? order.pickupPin : order.deliveryPin;

  const whatsappUrl = buildWhatsAppCheckoutUrl({
    orderCode,
    orderType: order.orderType,
    productName: order.productName,
    quantity: order.quantity,
    productSubtotalBs: order.productSubtotalBs,
    deliveryFeeBs: order.deliveryFeeBs,
    solidarityExtraBs,
    isSolidarityMeal: order.isSolidarityMeal,
    referenceCapBs: order.referenceCapBs,
    fulfillmentType: order.fulfillmentType,
    paymentMethod: order.paymentMethod,
    sellerName: order.sellerName,
    originZoneId: order.originZoneId,
    destinationZoneId: order.destinationZoneId,
    pickupAddress: order.pickupAddress,
    deliveryAddress: order.deliveryAddress,
    buyerName: order.buyerName,
    buyerPhone: order.buyerPhone,
    specialNotes: order.specialNotes,
    securityPin: visiblePin,
  });

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(orderCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      aria-label="Confirmación de pedido"
      className="rounded-2xl eco-card-altiplano p-5 space-y-4 relative"
    >
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar confirmación"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl eco-inset flex items-center justify-center"
        >
          <X className="w-4 h-4" strokeWidth={2} />
        </button>
      )}

      <div className="flex flex-wrap items-center gap-2 pr-10">
        <button
          type="button"
          onClick={() => void handleCopyCode()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl eco-inset font-brand text-[14px] font-bold eco-text tabular-nums"
        >
          <span>{orderCode}</span>
          {copiedCode ? (
            <Check className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
          ) : (
            <Copy className="w-4 h-4 eco-text-muted" strokeWidth={2} />
          )}
        </button>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium ${
            isPickup
              ? "bg-terracota text-white"
              : "bg-altiplano text-crema"
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>
            {isMandado
              ? "Mandado Libre"
              : order.isSolidarityMeal
              ? "Plato Solidario"
              : isPickup
              ? "Recoger en puesto"
              : "Envío sin emisiones"}
          </span>
        </span>
      </div>

      <div className="space-y-1.5">
        <h2 className="font-brand text-xl font-extrabold eco-text">
          {order.isSolidarityMeal
            ? "¡Gracias! Plato solidario registrado"
            : "Pedido registrado en EcoDohmi"}
        </h2>
        <p className="text-[15px] eco-text font-medium">
          {order.quantity > 1 && !order.productName.includes("x ")
            ? `${order.quantity}x `
            : ""}
          <strong>{order.productName}</strong>
        </p>

        {!isMandado && (
          <p className="text-[14px] eco-text tabular-nums">
            Total único al QR de la Casera:{" "}
            <strong className="font-brand font-extrabold eco-text-terracota">
              {formatBs(totalQrBs)}
            </strong>{" "}
            <span className="text-[13px] eco-text-muted">
              {isPickup
                ? solidarityExtraBs > 0
                  ? `(Productos ${formatBs(order.productSubtotalBs)} + Extra solidario ${formatBs(solidarityExtraBs)} · Recojo Bs 0)`
                  : "(Recoger en puesto Bs 0)"
                : `(Productos ${formatBs(order.productSubtotalBs)} + Envío ${formatBs(order.deliveryFeeBs)}${solidarityExtraBs > 0 ? ` + Extra ${formatBs(solidarityExtraBs)}` : ""})`}
            </span>
          </p>
        )}

        {solidarityExtraBs > 0 && (
          <p className="text-[13px] font-medium eco-text-altiplano inline-flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
            <span>
              Incluye +{formatBs(solidarityExtraBs)} solidarios directos para que la Casera prepare más platos hoy.
            </span>
          </p>
        )}

        <p className="text-[13px] eco-text-muted flex items-center gap-1.5">
          {isPickup ? (
            <>
              <Store className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
              <span>
                Recoger en {order.sellerName} ({getZoneName(order.originZoneId)}
                {order.pickupAddress ? ` · ${order.pickupAddress}` : ""})
              </span>
            </>
          ) : (
            <>
              <Bike className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} />
              <span className="tabular-nums">
                Ruta sin emisiones: {getZoneName(order.originZoneId)} →{" "}
                {getZoneName(order.destinationZoneId)} ({formatBs(order.deliveryFeeBs)})
              </span>
            </>
          )}
        </p>

        {!isPickup && order.deliveryAddress && (
          <p className="text-[13px] eco-text-muted flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-terracota shrink-0" strokeWidth={2} />
            <span>
              Referencia: <strong className="eco-text font-medium">{order.deliveryAddress}</strong>
            </span>
          </p>
        )}
      </div>

      {visiblePin && (
        <div className="rounded-2xl eco-pin-box p-4 text-center space-y-1.5">
          <span className="inline-flex items-center justify-center gap-1.5 text-[13px] font-medium text-crema/90">
            <KeyRound className="w-4 h-4 text-terracota" strokeWidth={2} />
            <span>
              {isPickup
                ? "PIN de retiro (muéstralo en la tienda de tu Casera):"
                : "PIN de entrega (díselo al Eco-Rider al recibir):"}
            </span>
          </span>
          <span className="block text-4xl font-extrabold tracking-[0.22em] eco-pin-digits">
            {visiblePin}
          </span>
          <span className="block text-[13px] text-crema/80">
            {isPickup
              ? "Muestra este PIN en el puesto de tu Casera para recoger sin fila."
              : "Indica este PIN al Eco-Rider al recibir tu pedido."}
          </span>
        </div>
      )}

      <p className="text-[13px] eco-text-muted leading-relaxed">
        {isPickup
          ? "Pagas el precio exacto a tu Casera vía QR y pasas a recoger sin fila."
          : ECODOHMI_COPY.singleQrDeliveryNote}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] px-4 py-3 rounded-xl eco-btn-cta font-brand font-bold text-[14px] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Enviar por WhatsApp</span>
        </a>

        <Link
          href="/marketplace"
          className="min-h-[48px] px-4 py-3 rounded-xl eco-btn-ghost font-medium text-[14px] inline-flex items-center justify-center gap-1.5 transition"
        >
          <span>Seguir viendo platos</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </Link>
      </div>

      {(!buyer || registeredHere) && (
        <PostOrderRegisterCard
          order={order}
          onRegistered={(u) => {
            setRegisteredHere(true);
            onBuyerRegistered?.(u);
          }}
        />
      )}
    </section>
  );
}
