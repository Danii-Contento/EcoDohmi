"use client";

import React from "react";
import { Bike, Coins, Package } from "lucide-react";

export type RiderTab = "disponibles" | "en_curso" | "ganancias";

interface RiderBottomNavProps {
  activeTab: RiderTab;
  availableCount: number;
  inProgressCount: number;
  completedCount: number;
  onSelectTab: (tab: RiderTab) => void;
}

export function RiderBottomNav({
  activeTab,
  availableCount,
  inProgressCount,
  completedCount,
  onSelectTab,
}: RiderBottomNavProps) {
  return (
    <nav
      aria-label="Navegación de entregas"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-arena bg-white/95 dark:bg-[#1A2C21]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-md sm:max-w-2xl mx-auto px-3 py-2 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onSelectTab("disponibles")}
          className={`min-h-[56px] px-2 py-2 rounded-xl text-[13px] font-medium transition flex flex-col items-center justify-center gap-1 active:scale-95 tabular-nums ${
            activeTab === "disponibles"
              ? "bg-terracota text-white"
              : "eco-btn-ghost"
          }`}
        >
          <Package
            className={`w-4 h-4 ${
              activeTab === "disponibles" ? "text-white" : "eco-text-altiplano"
            }`}
            strokeWidth={2}
          />
          <span>Disponibles ({availableCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("en_curso")}
          className={`min-h-[56px] px-2 py-2 rounded-xl text-[13px] font-medium transition flex flex-col items-center justify-center gap-1 active:scale-95 tabular-nums ${
            activeTab === "en_curso"
              ? "bg-terracota text-white"
              : "eco-btn-ghost"
          }`}
        >
          <Bike
            className={`w-4 h-4 ${
              activeTab === "en_curso" ? "text-white" : "eco-text-altiplano"
            }`}
            strokeWidth={2}
          />
          <span>En Curso ({inProgressCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("ganancias")}
          className={`min-h-[56px] px-2 py-2 rounded-xl text-[13px] font-medium transition flex flex-col items-center justify-center gap-1 active:scale-95 tabular-nums ${
            activeTab === "ganancias"
              ? "bg-terracota text-white"
              : "eco-btn-ghost"
          }`}
        >
          <Coins
            className={`w-4 h-4 ${
              activeTab === "ganancias" ? "text-white" : "eco-text-altiplano"
            }`}
            strokeWidth={2}
          />
          <span>Cobros ({completedCount})</span>
        </button>
      </div>
    </nav>
  );
}
