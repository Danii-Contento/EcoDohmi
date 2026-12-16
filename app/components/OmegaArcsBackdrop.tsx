import React from "react";

interface OmegaArcsBackdropProps {
  inverted?: boolean;
  className?: string;
}

/**
 * Recurso decorativo SVG puro de peso cero derivado de la curva Omega:
 * arcos concéntricos minimalistas al 8% de opacidad sobre Crema Papel (o 10% sobre Altiplano).
 */
export function OmegaArcsBackdrop({
  inverted = false,
  className = "",
}: OmegaArcsBackdropProps) {
  const stroke = inverted ? "#FAF7F2" : "#1E4D2B";
  const opacity = inverted ? 0.1 : 0.08;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 160"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M36 144h28a68 68 0 1 1 112 0h28"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M60 144h22a48 48 0 1 1 76 0h22"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M84 144h16a28 28 0 1 1 40 0h16"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
