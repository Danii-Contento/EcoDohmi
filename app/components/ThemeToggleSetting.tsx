"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/providers/ThemeProvider";

export function ThemeToggleSetting() {
  const { theme, mounted, setTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  return (
    <div className="rounded-2xl eco-inset p-4 min-h-[64px] flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <span className="block text-[14px] font-medium eco-text">
          {isDark ? "Modo Noche activado" : "Modo Día (Crema Papel AAA)"}
        </span>
        <p className="text-[13px] eco-text-muted leading-snug">
          Alto contraste pensado para leer cómodo bajo el sol de El Alto.
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Cambiar a Modo Día" : "Cambiar a Modo Noche"}
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={`relative inline-flex h-11 w-20 shrink-0 items-center rounded-full border transition-colors ${
          isDark
            ? "bg-terracota border-terracota-dark"
            : "bg-altiplano border-altiplano-dark"
        }`}
      >
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-carbon shadow transition-transform ${
            isDark ? "translate-x-10" : "translate-x-1"
          }`}
        >
          {isDark ? (
            <Moon className="w-4 h-4 text-terracota" strokeWidth={2} />
          ) : (
            <Sun className="w-4 h-4 text-altiplano" strokeWidth={2} />
          )}
        </span>
      </button>
    </div>
  );
}
