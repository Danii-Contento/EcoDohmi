"use client";

import React from "react";
import { ArrowRight, Bike, Coins, MapPin, Store } from "lucide-react";
import { formatBs, formatOrderCode } from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order } from "@/app/types/ecodohmi";

interface RiderAvailableListProps {
  orders: Order[];
  isLoading: boolean;
  actionBusyId: string | null;
  onAcceptOrder: (orderId: string) => void;
}

export function RiderAvailableList({
  orders,
  isLoading,
  actionBusyId,
  onAcceptOrder,
}: RiderAvailableListProps) {
  const deliveryOnlyOrders = orders.filter((o) => o.fulfillmentType === "delivery");

  return (
    <section aria-label="Envíos sin emisiones disponibles" className="space-y-3.5">
      <div className="rounded-2xl eco-card-altiplano px-4 py-3 text-[13px] eco-text flex items-center gap-2.5 tabular-nums">
        <Bike className="w-5 h-5 eco-text-altiplano shrink-0" strokeWidth={2} />
        <span>
          <strong className="font-medium">
            Movilidad sin emisiones (moto eléctrica o bicicleta):
          </strong>{" "}
          Bs 9 misma zona · Bs 11 contigua · Bs 12 interzonal.
        </span>
      </div>

      {isLoading ? (
        <div className="h-36 rounded-2xl eco-card animate-pulse" />
      ) : deliveryOnlyOrders.length === 0 ? (
        <div className="rounded-2xl eco-card p-7 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano">
            <Bike className="w-6 h-6" strokeWidth={2} />
          </div>
          <h2 className="font-brand text-xl font-bold eco-text">
            No hay envíos disponibles ahora
          </h2>
          <p className="text-[14px] eco-text-muted">
            Cuando llegue un envío sin emisiones o Mandado Libre aparecerá aquí.
          </p>
        </div>
      ) : (
        deliveryOnlyOrders.map((ord) => {
          const isBusy = actionBusyId === ord.id;
          const isMandado = ord.orderType === "mandado_libre";

          return (
            <article
              key={ord.id}
              className="rounded-2xl eco-card p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-brand text-[13px] font-bold eco-text-altiplano tabular-nums">
                      {formatOrderCode(ord.orderCode)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-altiplano text-crema text-[13px] font-medium">
                      {isMandado ? "Mandado Libre" : "Envío sin emisiones"}
                    </span>
                  </div>
                  <h2 className="font-brand text-lg font-extrabold eco-text leading-snug">
                    {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                    {ord.productName}
                  </h2>
                </div>

                <span className="px-3 py-1.5 rounded-xl eco-alert-success font-brand text-[18px] font-extrabold tabular-nums shrink-0">
                  +{formatBs(ord.deliveryFeeBs)}
                </span>
              </div>

              {/* Instrucción de cobro real en alto contraste */}
              <div className="rounded-xl bg-altiplano text-crema px-3.5 py-3 text-[14px] font-medium flex items-center gap-2.5 tabular-nums">
                <Coins className="w-5 h-5 text-terracota shrink-0" strokeWidth={2} />
                <span>
                  Cobrar{" "}
                  <strong className="font-brand font-extrabold">
                    {formatBs(ord.deliveryFeeBs)}
                  </strong>{" "}
                  a la Casera al recoger el pedido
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

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAcceptOrder(ord.id)}
                className="w-full min-h-[54px] py-3.5 px-5 rounded-xl eco-btn-cta font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
              >
                <span>{isBusy ? "Asignando..." : "Aceptar envío"}</span>
                <ArrowRight className="w-5 h-5" strokeWidth={2} />
              </button>
            </article>
          );
        })
      )}
    </section>
  );
}
