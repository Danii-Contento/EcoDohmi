"use client";

import React from "react";
import { Bike, Store } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { FulfillmentType } from "@/app/types/ecodohmi";

interface FulfillmentModeSelectorProps {
  value: FulfillmentType;
  deliveryFeeBs: number;
  onChange: (next: FulfillmentType) => void;
}

export function FulfillmentModeSelector({
  value,
  deliveryFeeBs,
  onChange,
}: FulfillmentModeSelectorProps) {
  const isPickup = value === "pickup";

  return (
    <div className="space-y-2">
      <span className="block text-[13px] font-medium eco-text">
        ¿Cómo quieres recibir tu pedido?
      </span>
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() => onChange("delivery")}
          className={`min-h-[54px] px-3.5 py-2.5 rounded-xl text-[14px] font-medium flex items-center justify-between gap-2 border text-left transition ${
            !isPickup
              ? "bg-altiplano text-crema border-altiplano"
              : "eco-btn-ghost"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Bike
              className={`w-5 h-5 shrink-0 ${
                !isPickup ? "text-terracota" : "eco-text-altiplano"
              }`}
              strokeWidth={2}
            />
            <span>Envío sin emisiones (Moto eléctrica / Bici)</span>
          </span>
          <span className="font-brand font-bold tabular-nums shrink-0">
            {formatBs(deliveryFeeBs)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange("pickup")}
          className={`min-h-[54px] px-3.5 py-2.5 rounded-xl text-[14px] font-medium flex items-center justify-between gap-2 border text-left transition ${
            isPickup
              ? "bg-terracota text-white border-terracota"
              : "eco-btn-ghost"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Store
              className={`w-5 h-5 shrink-0 ${
                isPickup ? "text-white" : "eco-text-altiplano"
              }`}
              strokeWidth={2}
            />
            <span>Recoger en tienda (Gratis — Bs 0)</span>
          </span>
          <span className="font-brand font-bold tabular-nums shrink-0">
            Bs 0
          </span>
        </button>
      </div>
    </div>
  );
}
