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
      className="rounded-2xl eco-card-terracota px-3.5 py-3 flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2 min-w-0">
          <span className="mt-0.5 eco-text-terracota-ink shrink-0">
            <HeartHandshake className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-brand text-title-sm eco-text-terracota-ink leading-snug tabular-nums">
              {total} de {goal} platos solidarios
            </p>
            <p className="text-body-sm eco-text-terracota-ink/85 dark:text-crema/80 leading-snug">
              Pagados directo al QR de Caseras en El Alto
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSolidarityModal}
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-terracota hover:bg-terracota-dark text-white font-brand text-[13px] font-bold whitespace-nowrap transition duration-state-change ease-state-change active:scale-[0.97]"
        >
          <HeartHandshake className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Invitar plato</span>
        </button>
      </div>

      <div className="flex items-center gap-2.5">
        <div
          role="progressbar"
          aria-valuenow={total}
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-label="Progreso de campaña solidaria"
          className="flex-1 h-1.5 rounded-full bg-arena dark:bg-altiplano/50 overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-terracota transition-all duration-card-transition ease-card-transition"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
        <span className="font-brand text-[13px] font-bold eco-text-terracota-ink tabular-nums whitespace-nowrap">
          {progressPct}% meta
        </span>
      </div>
    </section>
  );
}
