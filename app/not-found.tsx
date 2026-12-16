import React from "react";
import Link from "next/link";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen eco-page flex flex-col items-center justify-center p-5 text-center font-sans">
      <div className="max-w-md w-full eco-card p-6 rounded-2xl space-y-4">
        <div className="flex justify-center">
          <EcoDohmiLogo variant="vertical" size="md" />
        </div>
        <h2 className="font-brand text-2xl font-extrabold eco-text">
          Puesto o página no encontrada
        </h2>
        <p className="text-[14px] eco-text-muted leading-relaxed">
          Esta dirección no existe o la casera cambió el enlace de su vitrina.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 min-h-[48px] rounded-2xl eco-btn-cta text-[14px] font-medium"
          >
            Volver a EcoDohmi
          </Link>
        </div>
      </div>
    </div>
  );
}
