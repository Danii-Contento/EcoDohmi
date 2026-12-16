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
    <div className="rounded-2xl eco-card-terracota p-3.5 space-y-2.5">
      <label className="flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-1 w-4 h-4 accent-[#D96B27]"
        />
        <span className="text-[13px] eco-text leading-snug">
          <strong className="font-brand font-bold inline-flex items-center gap-1">
            <HeartHandshake className="w-4 h-4 text-terracota" strokeWidth={2} />
            <span>Donar un extra solidario a {sellerName}</span>
          </strong>
          <span className="block eco-text-muted mt-0.5">
            100% va a su QR para que pueda preparar más platos solidarios hoy.
          </span>
        </span>
      </label>

      {enabled && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          {SOLIDARITY_EXTRA_AMOUNTS_BS.map((amt) => {
            const selected = amountBs === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => onSelectAmount(amt)}
                className={`min-h-[42px] rounded-xl font-brand text-[14px] font-bold tabular-nums transition ${
                  selected ? "bg-terracota text-white" : "eco-btn-ghost"
                }`}
              >
                +Bs {amt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
