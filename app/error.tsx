"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("EcoDohmi error interceptado:", error);
  }, [error]);

  return (
    <div className="min-h-screen eco-page flex flex-col items-center justify-center p-5 text-center">
      <div className="max-w-md w-full eco-card p-6 rounded-2xl space-y-4">
        <div className="flex justify-center">
          <EcoDohmiLogo variant="icon" size="lg" />
        </div>
        <h2 className="font-brand text-2xl font-extrabold eco-text">
          Un momentito, vecino
        </h2>
        <p className="text-[14px] eco-text-muted leading-relaxed">
          Hubo una pausa breve en la señal. Puedes volver a intentar o regresar
          al inicio de EcoDohmi.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 min-h-[48px] rounded-2xl eco-btn-cta text-[14px] font-medium inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={2} />
            <span>Reintentar</span>
          </button>
          <Link
            href="/"
            className="px-6 min-h-[48px] rounded-2xl eco-btn-ghost text-[14px] font-medium inline-flex items-center justify-center"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
