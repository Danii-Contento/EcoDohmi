"use client";

import React from "react";
import { Bike, KeyRound, Package, Store } from "lucide-react";
import {
  formatBs,
  formatOrderCode,
  getOrderStatusCopy,
} from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order } from "@/app/types/ecodohmi";

interface AdminOrdersTabProps {
  orders: Order[];
}

export function AdminOrdersTab({ orders }: AdminOrdersTabProps) {
  return (
    <section aria-label="Supervisión de pedidos" className="rounded-2xl eco-card p-4 space-y-3">
      <h2 className="font-brand text-headline-md eco-text inline-flex items-center gap-2 tabular-nums">
        <Package className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
        <span>Pedidos recientes ({orders.length})</span>
      </h2>

      {orders.length === 0 ? (
        <p className="text-body-sm eco-text-muted">Aún no hay pedidos registrados.</p>
      ) : (
        <div className="space-y-2.5">
          {orders.map((ord) => {
            const isPickup = ord.fulfillmentType === "pickup";
            const statusCopy = getOrderStatusCopy(ord.status, ord.fulfillmentType);
            const totalBs =
              ord.productSubtotalBs +
              (isPickup ? 0 : ord.deliveryFeeBs) +
              Number(ord.solidarityExtraBs ?? 0);

            return (
              <article
                key={ord.id}
                className="rounded-xl eco-inset p-3.5 flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[13px] font-medium ${
                      isPickup ? "bg-terracota text-white" : "bg-altiplano text-crema"
                    }`}
                  >
                    {isPickup ? (
                      <Store className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      <Bike className="w-3.5 h-3.5" strokeWidth={2} />
                    )}
                    <span>{statusCopy.shortLabel}</span>
                  </span>

                  <span className="font-brand text-[13px] font-bold eco-text-muted tabular-nums">
                    {formatOrderCode(ord.orderCode)} · {formatBs(totalBs)}
                  </span>
                </div>

                <div>
                  <strong className="font-brand text-[14px] font-bold eco-text block">
                    {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                    {ord.productName}
                  </strong>
                  <p className="text-[13px] eco-text-muted">
                    Puesto: {ord.sellerName} · Vecino: {ord.buyerName} ·{" "}
                    {getZoneName(ord.originZoneId)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[13px] eco-text-altiplano tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>PIN Retiro: {ord.pickupPin || "----"}</span>
                  </span>
                  {!isPickup && (
                    <span>PIN Entrega: {ord.deliveryPin || "----"}</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
