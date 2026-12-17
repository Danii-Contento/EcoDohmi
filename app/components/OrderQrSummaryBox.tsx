"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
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
    <div className="relative overflow-hidden rounded-2xl eco-card p-4 flex flex-col gap-3">
      <svg
        className="pointer-events-none absolute right-2 top-2 w-20 h-14 opacity-[0.08] eco-text-altiplano"
        viewBox="0 0 80 56"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 50 H20 C13 43, 10 34, 10 26 C10 13, 24 4, 40 4 C56 4, 70 13, 70 26 C70 34, 67 43, 60 50 H70"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <h3 className="relative font-brand text-title-sm eco-text-altiplano text-balance">
        Pago Único Directo al QR de tu Casera
      </h3>

      <div className="relative flex flex-col gap-2 text-body-md">
        <div className="flex items-center justify-between gap-2">
          <span className="eco-text-muted">
            {isPickup ? "Productos (100% Casera):" : "Productos (100% Casera):"}
          </span>
          <strong className="font-medium eco-text tabular-nums">
            {formatBs(productSubtotalBs)}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="eco-text-muted">
            {isPickup ? "Recoger en puesto:" : "Envío sin emisiones:"}
          </span>
          <strong className="font-medium eco-text tabular-nums">
            {formatBs(deliveryFeeBs)}
          </strong>
        </div>

        {solidarityExtraBs > 0 && (
          <div className="flex items-center justify-between gap-2 eco-text-terracota">
            <span>Aporte Solidario:</span>
            <strong className="font-brand font-bold tabular-nums">
              +{formatBs(solidarityExtraBs)}
            </strong>
          </div>
        )}
      </div>

      <hr className="border-arena dark:border-altiplano/60" />

      <div className="flex items-center justify-between gap-2">
        <span className="font-brand text-title-sm eco-text text-balance">
          Total único a pagar por QR
        </span>
        <span className="font-brand text-display-price eco-text tabular-nums whitespace-nowrap">
          {formatBs(totalUniqueQrBs)}
        </span>
      </div>

      <div className="rounded-xl eco-alert-success px-3 py-2.5 flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
        <p className="text-body-sm leading-snug text-pretty">
          {isPickup
            ? "Haces 1 solo pago QR a tu Casera. Recoges tu pedido directo en el puesto con tu código PIN de seguridad."
            : ECODOHMI_COPY.singleQrDeliveryNote}
        </p>
      </div>
    </div>
  );
}
