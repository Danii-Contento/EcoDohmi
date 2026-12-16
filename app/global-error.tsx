"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("EcoDohmi Global Error:", error);
  }, [error]);

  return (
    <html lang="es">
      <body className="min-h-screen bg-[#FAF7F2] text-[#1F2421] flex flex-col items-center justify-center p-5 text-center font-sans">
        <div className="max-w-md w-full bg-white border border-[#E6DFD3] p-6 rounded-2xl space-y-4">
          <h2 className="text-2xl font-extrabold text-[#1E4D2B]">
            EcoDohmi El Alto
          </h2>
          <p className="text-[14px] text-[#4A544E]">
            Estamos reconectando los puestos del barrio. Pulsa reintentar para
            continuar.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 min-h-[48px] rounded-2xl bg-[#D96B27] text-white text-[14px] font-medium hover:bg-[#BE5B1D] transition"
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
