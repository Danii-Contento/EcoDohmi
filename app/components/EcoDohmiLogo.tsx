import React from "react";

export type EcoDohmiLogoVariant = "horizontal" | "vertical" | "icon";

interface EcoDohmiLogoProps {
  variant?: EcoDohmiLogoVariant;
  inverted?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Sistema de Logotipo SVG puro (< 2 KB) de EcoDohmi ("Portal Omega Geométrico"):
 * Arco Omega sólido redondeado (#1E4D2B) abrazando brote minimalista de 2 trazos (#D96B27).
 */
export function EcoDohmiLogo({
  variant = "horizontal",
  inverted = false,
  size = "md",
  className = "",
}: EcoDohmiLogoProps) {
  const omegaColor = inverted ? "#FAF7F2" : "#1E4D2B";
  const sproutColor = "#D96B27";
  const iconBoxBg = inverted
    ? "bg-altiplano border border-crema/20"
    : "bg-crema border border-arena";

  const iconDims =
    size === "sm"
      ? "w-8 h-8"
      : size === "lg"
      ? "w-14 h-14"
      : "w-9 h-9 sm:w-10 sm:h-10";

  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={variant === "icon" ? "w-full h-full" : `${iconDims} shrink-0`}
      aria-hidden="true"
    >
      <path
        d="M12 48h8a20 20 0 1 1 24 0h8"
        stroke={omegaColor}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 45c0-10 3-17 9-22"
        stroke={sproutColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M32 40c-2-6.5-5.5-11-10-13.5"
        stroke={sproutColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );

  if (variant === "icon") {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-2xl p-1.5 ${iconBoxBg} ${iconDims} ${className}`}
        aria-label="EcoDohmi"
      >
        {mark}
      </span>
    );
  }

  const wordmarkSize =
    size === "sm"
      ? "text-[15px] sm:text-lg"
      : size === "lg"
      ? "text-2xl sm:text-3xl"
      : "text-base sm:text-xl";

  const wordmark = (
    <span
      className={`font-brand font-extrabold tracking-tight leading-none ${wordmarkSize}`}
    >
      <span className={inverted ? "text-crema" : "text-altiplano dark:text-crema"}>
        Eco
      </span>
      <span className={inverted ? "text-crema/90" : "text-carbon dark:text-crema"}>
        Dohmi
      </span>
    </span>
  );

  if (variant === "vertical") {
    return (
      <span
        className={`inline-flex flex-col items-center gap-2 text-center ${className}`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-2xl p-2 ${iconBoxBg}`}
        >
          {mark}
        </span>
        {wordmark}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 sm:gap-2 ${className}`}>
      {mark}
      {wordmark}
    </span>
  );
}
