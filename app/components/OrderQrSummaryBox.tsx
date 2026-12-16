"use client";

import React from "react";
import { ECODOHMI_COPY, formatBs } from "@/app/lib/friendlyCopy";

interface OrderQrSummaryBoxProps {
  isPickup: boolean;
  productSubtotalBs: number;
  deliveryFeeBs: number;
  solidarityExtraBs: number;
}

export function OrderQrSummaryBox({
  isPickup,
  productSubtotalBs,
  deliveryFeeBs,
  solidarityExtraBs,
}: OrderQrSummaryBoxProps) {
  const totalUniqueQrBs = productSubtotalBs + deliveryFeeBs + solidarityExtraBs;

  return (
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
          {isPickup ? "Recoger en puesto:" : "Envío sin emisiones:"}
        </span>
        <strong className="font-brand font-bold tabular-nums">
          {formatBs(deliveryFeeBs)}
        </strong>
      </div>

      {solidarityExtraBs > 0 && (
        <div className="flex justify-between gap-2 eco-text-terracota">
          <span>Extra solidario (más platos hoy):</span>
          <strong className="font-brand font-bold tabular-nums">
            +{formatBs(solidarityExtraBs)}
          </strong>
        </div>
      )}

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
  );
}
