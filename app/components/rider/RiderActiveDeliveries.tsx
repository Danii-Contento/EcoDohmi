"use client";

import React from "react";
import {
  ArrowRight,
  Bike,
  Check,
  Coins,
  KeyRound,
  MapPin,
  MessageCircle,
  Store,
} from "lucide-react";
import { formatBs, formatOrderCode } from "@/app/lib/friendlyCopy";
import { toWhatsAppDigits } from "@/app/lib/phone";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order } from "@/app/types/ecodohmi";

interface RiderActiveDeliveriesProps {
  orders: Order[];
  pinInputs: Record<string, string>;
  actionBusyId: string | null;
  onPinChange: (orderId: string, digits: string) => void;
  onValidatePickup: (orderId: string) => void;
  onValidateDelivery: (orderId: string) => void;
}

export function RiderActiveDeliveries({
  orders,
  pinInputs,
  actionBusyId,
  onPinChange,
  onValidatePickup,
  onValidateDelivery,
}: RiderActiveDeliveriesProps) {
  return (
    <section aria-label="Entregas en curso" className="space-y-4">
      {orders.length === 0 ? (
        <div className="rounded-2xl eco-card p-7 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano">
            <Bike className="w-6 h-6" strokeWidth={2} />
          </div>
          <h2 className="font-brand text-xl font-bold eco-text">
            No tienes entregas en curso
          </h2>
          <p className="text-[14px] eco-text-muted">
            Acepta un envío en Disponibles para recogerlo y entregarlo con Doble PIN.
          </p>
        </div>
      ) : (
        orders.map((ord) => {
          const isBusy = actionBusyId === ord.id;
          const isPickupStep = ord.status === "pending_pickup";
          const sellerWa = toWhatsAppDigits(ord.sellerPhone);
          const buyerWa = toWhatsAppDigits(ord.buyerPhone);

          return (
            <article
              key={ord.id}
              className="rounded-2xl eco-card-altiplano p-4 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-brand text-[13px] font-bold eco-text-altiplano tabular-nums">
                      {formatOrderCode(ord.orderCode)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-altiplano text-crema text-[13px] font-medium">
                      {isPickupStep ? "Recoger en tienda" : "En camino al vecino"}
                    </span>
                  </div>
                  <h2 className="font-brand text-lg font-extrabold eco-text leading-snug">
                    {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                    {ord.productName}
                  </h2>
                </div>
                <span className="font-brand text-[18px] font-extrabold eco-text-terracota tabular-nums shrink-0">
                  +{formatBs(ord.deliveryFeeBs)}
                </span>
              </div>

              {/* Instrucción de cobro en tienda en alto contraste */}
              <div className="rounded-xl bg-altiplano text-crema px-3.5 py-3 text-[14px] font-medium flex items-center gap-2.5 tabular-nums">
                <Coins className="w-5 h-5 text-terracota shrink-0" strokeWidth={2} />
                <span>
                  {isPickupStep
                    ? `Cobrar ${formatBs(ord.deliveryFeeBs)} a la Casera al recoger el pedido`
                    : `Tarifa ${formatBs(ord.deliveryFeeBs)} ya cobrada en tienda · No cobrar al vecino`}
                </span>
              </div>

              <div className="rounded-2xl eco-inset p-3.5 space-y-2 text-[14px]">
                <p className="eco-text flex items-start gap-2">
                  <Store
                    className="w-4 h-4 eco-text-altiplano shrink-0 mt-1"
                    strokeWidth={2}
                  />
                  <span>
                    <strong className="font-brand font-bold">
                      Origen ({getZoneName(ord.originZoneId)}):
                    </strong>{" "}
                    {ord.sellerName}
                    {ord.pickupAddress ? ` · ${ord.pickupAddress}` : ""}
                  </span>
                </p>
                <p className="eco-text flex items-start gap-2">
                  <MapPin
                    className="w-4 h-4 text-terracota shrink-0 mt-1"
                    strokeWidth={2}
                  />
                  <span>
                    <strong className="font-brand font-bold">
                      Destino ({getZoneName(ord.destinationZoneId)}):
                    </strong>{" "}
                    {ord.buyerName}
                    {ord.deliveryAddress ? ` · ${ord.deliveryAddress}` : ""}
                  </span>
                </p>
                {ord.specialNotes && (
                  <p className="text-[13px] eco-card-terracota rounded-xl px-3 py-2">
                    Nota: {ord.specialNotes}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {sellerWa && (
                  <a
                    href={`https://wa.me/${sellerWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-3 rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle
                      className="w-4 h-4 eco-text-altiplano shrink-0"
                      strokeWidth={2}
                    />
                    <span>WhatsApp Casera</span>
                  </a>
                )}
                {buyerWa && (
                  <a
                    href={`https://wa.me/${buyerWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-3 rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle
                      className="w-4 h-4 eco-text-altiplano shrink-0"
                      strokeWidth={2}
                    />
                    <span>WhatsApp Vecino</span>
                  </a>
                )}
              </div>

              {isPickupStep ? (
                <div className="rounded-2xl eco-pin-box p-4 space-y-3.5">
                  <div className="text-center space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-crema/90">
                      <KeyRound className="w-4 h-4 text-terracota" strokeWidth={2} />
                      <span>Paso 1 · PIN de retiro en tienda</span>
                    </span>
                    <p className="text-[14px] text-crema leading-snug">
                      Cobra {formatBs(ord.deliveryFeeBs)} a la Casera y pídele el PIN de 4 números.
                    </p>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    aria-label="PIN de retiro de 4 dígitos"
                    value={pinInputs[ord.id] || ""}
                    onChange={(e) =>
                      onPinChange(ord.id, e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    placeholder="0 0 0 0"
                    className="w-full min-h-[56px] px-4 rounded-xl bg-white text-carbon border border-arena font-brand text-3xl font-extrabold tracking-[0.35em] text-center tabular-nums focus:outline-none focus:border-terracota"
                  />

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onValidatePickup(ord.id)}
                    className="w-full min-h-[54px] py-3.5 px-5 rounded-xl eco-btn-cta font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 active:scale-95 transition disabled:opacity-60"
                  >
                    <span>{isBusy ? "Validando PIN..." : "Confirmar retiro"}</span>
                    <ArrowRight className="w-5 h-5" strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl eco-pin-box p-4 space-y-3.5">
                  <div className="text-center space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-crema/90">
                      <KeyRound className="w-4 h-4 text-terracota" strokeWidth={2} />
                      <span>Paso 2 · PIN de entrega al vecino</span>
                    </span>
                    <p className="text-[14px] text-crema leading-snug">
                      Entrega el pedido y pídele el PIN de 4 números al vecino (ya está pagado).
                    </p>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    aria-label="PIN de entrega de 4 dígitos"
                    value={pinInputs[ord.id] || ""}
                    onChange={(e) =>
                      onPinChange(ord.id, e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    placeholder="0 0 0 0"
                    className="w-full min-h-[56px] px-4 rounded-xl bg-white text-carbon border border-arena font-brand text-3xl font-extrabold tracking-[0.35em] text-center tabular-nums focus:outline-none focus:border-terracota"
                  />

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onValidateDelivery(ord.id)}
                    className="w-full min-h-[54px] py-3.5 px-5 rounded-xl eco-btn-cta font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 active:scale-95 transition disabled:opacity-60"
                  >
                    <Check className="w-5 h-5" strokeWidth={2} />
                    <span>{isBusy ? "Confirmando entrega..." : "Confirmar entrega"}</span>
                  </button>
                </div>
              )}
            </article>
          );
        })
      )}
    </section>
  );
}
