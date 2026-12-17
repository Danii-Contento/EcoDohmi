"use client";

import React from "react";
import { Bike, Check, Store } from "lucide-react";
import { ENABLE_DELIVERY_MODE } from "@/app/lib/featureFlags";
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
  const isPickup = !ENABLE_DELIVERY_MODE || value === "pickup";

  return (
    <div className="space-y-2">
      <span className="block text-body-sm eco-text-muted">
        Modalidad de entrega
      </span>
      <div className="grid grid-cols-2 gap-3 items-stretch">
        <button
          type="button"
          aria-pressed={isPickup}
          onClick={() => onChange("pickup")}
          className={`h-full text-left rounded-2xl p-3 flex flex-col gap-1.5 transition-colors duration-state-change ease-state-change ${
            isPickup
              ? "border-2 border-altiplano bg-soft-moss dark:bg-[#1E3827]"
              : "border border-arena dark:border-altiplano bg-white dark:bg-[#1A2C21] hover:bg-crema dark:hover:bg-[#15241B]"
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                isPickup
                  ? "bg-altiplano text-crema"
                  : "eco-inset eco-text-altiplano"
              }`}
            >
              <Store className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <span
              className={`inline-flex items-center justify-center w-5 h-5 rounded-full ${
                isPickup
                  ? "bg-altiplano text-crema"
                  : "border border-arena bg-white dark:bg-transparent"
              }`}
            >
              {isPickup && <Check className="w-3 h-3" strokeWidth={2} aria-hidden="true" />}
            </span>
          </div>

          <span
            className={`mt-1 font-brand text-title-sm leading-tight ${
              isPickup ? "eco-text-altiplano" : "eco-text"
            }`}
          >
            Recoger en puesto
          </span>
          <span
            className={`text-body-sm tabular-nums ${
              isPickup ? "eco-text-altiplano" : "eco-text-muted"
            }`}
          >
            Gratis (Bs 0)
          </span>
        </button>

        {ENABLE_DELIVERY_MODE ? (
          <button
            type="button"
            aria-pressed={!isPickup}
            onClick={() => onChange("delivery")}
            className={`h-full text-left rounded-2xl p-3 flex flex-col gap-1.5 transition-colors duration-state-change ease-state-change ${
              !isPickup
                ? "border-2 border-altiplano bg-soft-moss dark:bg-[#1E3827]"
                : "border border-arena dark:border-altiplano bg-white dark:bg-[#1A2C21] hover:bg-crema dark:hover:bg-[#15241B]"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                  !isPickup
                    ? "bg-altiplano text-crema"
                    : "eco-inset eco-text-altiplano"
                }`}
              >
                <Bike className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full ${
                  !isPickup
                    ? "bg-altiplano text-crema"
                    : "border border-arena bg-white dark:bg-transparent"
                }`}
              >
                {!isPickup && <Check className="w-3 h-3" strokeWidth={2} aria-hidden="true" />}
              </span>
            </div>

            <span
              className={`mt-1 font-brand text-title-sm leading-tight ${
                !isPickup ? "eco-text-altiplano" : "eco-text"
              }`}
            >
              Envío sin emisiones
            </span>
            <span
              className={`text-body-sm tabular-nums ${
                !isPickup ? "eco-text-altiplano" : "eco-text-muted"
              }`}
            >
              {formatBs(deliveryFeeBs)}
            </span>
          </button>
        ) : (
          <div
            aria-disabled="true"
            className="h-full text-left rounded-2xl border border-arena dark:border-altiplano eco-inset p-3 flex flex-col gap-1.5 opacity-80"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-[#1A2C21] border border-arena dark:border-altiplano eco-text-muted">
                <Bike className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="px-2 py-0.5 rounded-full bg-arena/70 dark:bg-altiplano/40 text-[13px] font-medium eco-text-muted">
                Pronto
              </span>
            </div>

            <span className="mt-1 font-brand text-title-sm eco-text-muted leading-tight">
              Envío sin emisiones
            </span>
            <span className="text-body-sm eco-text-muted">
              Próximamente
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
