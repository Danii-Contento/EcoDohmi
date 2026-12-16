"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { formatBs, formatOrderCode } from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order } from "@/app/types/ecodohmi";

interface RiderEarningsTabProps {
  completedOrders: Order[];
}

export function RiderEarningsTab({ completedOrders }: RiderEarningsTabProps) {
  const totalEarnedBs = completedOrders.reduce(
    (sum, item) => sum + Math.round(Number(item.deliveryFeeBs || 0)),
    0
  );

  return (
    <section aria-label="Mis entregas y cobros" className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl eco-card p-4">
          <span className="text-[13px] eco-text-muted block">
            Tarifas cobradas
          </span>
          <span className="font-brand text-3xl font-extrabold eco-text-terracota tabular-nums block mt-1">
            {formatBs(totalEarnedBs)}
          </span>
          <span className="text-[13px] eco-text-altiplano font-medium">
            cobradas en tienda al recoger
          </span>
        </div>

        <div className="rounded-2xl eco-card-altiplano p-4">
          <span className="text-[13px] eco-text-muted block">
            Entregas con PIN
          </span>
          <span className="font-brand text-3xl font-extrabold eco-text-altiplano tabular-nums block mt-1">
            {completedOrders.length}
          </span>
          <span className="text-[13px] eco-text-muted">verificadas</span>
        </div>
      </div>

      <div className="rounded-2xl eco-card p-4 space-y-3">
        <h2 className="font-brand text-lg font-bold eco-text tabular-nums">
          Historial de entregas ({completedOrders.length})
        </h2>

        {completedOrders.length === 0 ? (
          <p className="text-[14px] eco-text-muted">
            Completa tu primera entrega validando el Doble PIN para ver aquí tu historial.
          </p>
        ) : (
          <div className="space-y-2.5">
            {completedOrders.map((ord) => (
              <article
                key={ord.id}
                className="p-3.5 rounded-xl eco-inset flex items-center justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <span className="inline-flex items-center gap-1 font-brand text-[13px] font-bold eco-text-altiplano tabular-nums">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>{formatOrderCode(ord.orderCode)} · Entregado</span>
                  </span>
                  <h3 className="font-brand text-[15px] font-bold eco-text truncate">
                    {ord.productName}
                  </h3>
                  <p className="text-[13px] eco-text-muted">
                    {getZoneName(ord.originZoneId)} → {getZoneName(ord.destinationZoneId)}
                  </p>
                </div>
                <span className="font-brand text-lg font-extrabold eco-text-terracota tabular-nums shrink-0">
                  +{formatBs(ord.deliveryFeeBs)}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
