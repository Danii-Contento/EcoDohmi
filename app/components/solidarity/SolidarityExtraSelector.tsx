"use client";

import React from "react";
import { HeartHandshake } from "lucide-react";
import { SOLIDARITY_EXTRA_AMOUNTS_BS } from "@/app/lib/featureFlags";

interface SolidarityExtraSelectorProps {
  sellerName: string;
  enabled: boolean;
  amountBs: number;
  onToggle: (next: boolean) => void;
  onSelectAmount: (amount: number) => void;
}

export function SolidarityExtraSelector({
  sellerName,
  enabled,
  amountBs,
  onToggle,
  onSelectAmount,
}: SolidarityExtraSelectorProps) {
  return (
    <div className="rounded-2xl eco-card-terracota p-4 flex flex-col gap-3">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 eco-text-terracota-ink shrink-0">
          <HeartHandshake className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h3 className="font-brand text-title-sm eco-text-terracota-ink">
            ¿Sumas un Aporte Solidario?
          </h3>
          <p className="text-body-sm eco-text-terracota-ink/85 dark:text-crema/80 text-pretty">
            Va 100% directo al QR de {sellerName} para preparar más platos solidarios hoy.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          aria-pressed={!enabled}
          onClick={() => onToggle(false)}
          className={`min-h-[38px] px-1 rounded-full font-brand text-[13px] font-bold tabular-nums transition-colors duration-state-change ease-state-change ${
            !enabled
              ? "bg-terracota border border-terracota text-white"
              : "eco-btn-ghost"
          }`}
        >
          No hoy
        </button>

        {SOLIDARITY_EXTRA_AMOUNTS_BS.map((amt) => {
          const selected = enabled && amountBs === amt;
          return (
            <button
              key={amt}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                onToggle(true);
                onSelectAmount(amt);
              }}
              className={`min-h-[38px] px-1 rounded-full font-brand text-[13px] font-bold tabular-nums transition-colors duration-state-change ease-state-change ${
                selected
                  ? "bg-terracota border border-terracota text-white"
                  : "eco-btn-ghost"
              }`}
            >
              +Bs {amt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
