"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { SOLIDARITY_GOAL_MEALS } from "@/app/lib/featureFlags";
import { EcoDohmiLogo } from "./EcoDohmiLogo";

/**
 * Barra superior minimalista en Verde Altiplano (#1E4D2B):
 * solo logotipo EcoDohmi y el objetivo comunitario de platos solidarios.
 */
export function AppTopBar() {
  const [totalMeals, setTotalMeals] = useState(0);
  const [goalMeals, setGoalMeals] = useState(SOLIDARITY_GOAL_MEALS);

  useEffect(() => {
    let active = true;
    fetch("/api/solidarity", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.stats) return;
        setTotalMeals(Number(data.stats.totalMeals ?? 0));
        setGoalMeals(Number(data.stats.goalMeals ?? SOLIDARITY_GOAL_MEALS));
      })
      .catch(() => {
        // fallback silencioso al objetivo base
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 w-full relative overflow-hidden bg-altiplano text-crema border-b border-altiplano-dark shadow-card-soft">
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.08]"
        viewBox="0 0 390 64"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M95 62 C95 22, 138 6, 195 6 C252 6, 295 22, 295 62"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M120 62 C120 30, 152 16, 195 16 C238 16, 270 30, 270 62"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-crema"
          aria-label="Inicio EcoDohmi"
        >
          <EcoDohmiLogo variant="horizontal" inverted size="sm" />
        </Link>

        <div
          aria-label="Objetivo de platos solidarios"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-crema text-[13px] font-medium tabular-nums whitespace-nowrap"
        >
          <HeartHandshake
            className="w-4 h-4 text-terracota-tint shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>
            {totalMeals} / {goalMeals} platos solidarios
          </span>
        </div>
      </div>
    </header>
  );
}
