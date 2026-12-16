"use client";

import React from "react";
import { HeartHandshake } from "lucide-react";
import { SOLIDARITY_GOAL_MEALS } from "@/app/lib/featureFlags";
import { SolidarityStats } from "@/app/types/ecodohmi";

interface SolidarityImpactBarProps {
  stats: SolidarityStats | null;
  onOpenSolidarityModal: () => void;
}

export function SolidarityImpactBar({
  stats,
  onOpenSolidarityModal,
}: SolidarityImpactBarProps) {
  const total = stats?.totalMeals ?? 0;
  const goal = stats?.goalMeals ?? SOLIDARITY_GOAL_MEALS;
  const progressPct = Math.min(100, Math.round((total / Math.max(1, goal)) * 100));

  return (
    <section
      aria-label="Meta comunitaria de platos solidarios"
      className="rounded-2xl eco-card-altiplano p-3.5 sm:p-4 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center eco-text-terracota shrink-0">
            <HeartHandshake className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-brand text-[15px] font-extrabold eco-text leading-snug tabular-nums">
              {total} de {goal} platos solidarios
            </p>
            <p className="text-[13px] eco-text-muted leading-snug">
              Pagados directo al QR de Caseras en El Alto
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSolidarityModal}
          className="px-3.5 min-h-[42px] rounded-xl eco-btn-cta font-brand text-[13px] font-bold inline-flex items-center gap-1.5 shrink-0 active:scale-[0.98] transition"
        >
          <HeartHandshake className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Invitar plato</span>
        </button>
      </div>

      <div
        role="progressbar"
        aria-valuenow={total}
        aria-valuemin={0}
        aria-valuemax={goal}
        className="w-full h-2.5 rounded-full bg-arena/60 dark:bg-altiplano/50 overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-terracota transition-all duration-300"
          style={{ width: `${Math.max(4, progressPct)}%` }}
        />
      </div>
    </section>
  );
}
