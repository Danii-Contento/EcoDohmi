"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bike, ShoppingBag, Store, User, X } from "lucide-react";

interface AccessPortalModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Portal claro de acceso ("Ingresar") que separa:
 * - Rama con registro obligatorio: Caseras y Eco-Riders
 * - Rama opcional: Vecinos ya registrados (para compras en puesto no se requiere cuenta)
 */
export function AccessPortalModal({ open, onClose }: AccessPortalModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ingresar a EcoDohmi"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-medium eco-text-altiplano block">
              Acceso a cuentas
            </span>
            <h2 className="font-brand text-xl font-extrabold eco-text">
              ¿Cómo quieres ingresar?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        <div className="space-y-2.5">
          <Link
            href="/panel-caserita"
            onClick={onClose}
            className="eco-card-altiplano rounded-2xl p-3.5 flex items-center justify-between gap-3 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-altiplano text-crema flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <strong className="font-brand text-[16px] font-bold eco-text block">
                  Soy Casera
                </strong>
                <span className="text-[13px] eco-text-muted block">
                  Entrar o registrar mi puesto (cuenta obligatoria)
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} />
          </Link>

          <Link
            href="/panel-rider"
            onClick={onClose}
            className="eco-card rounded-2xl p-3.5 flex items-center justify-between gap-3 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl eco-inset flex items-center justify-center shrink-0 eco-text-altiplano">
                <Bike className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <strong className="font-brand text-[16px] font-bold eco-text block">
                  Soy Eco-Rider
                </strong>
                <span className="text-[13px] eco-text-muted block">
                  Entrar o agendar visita de pre-registro
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 eco-text-altiplano shrink-0" strokeWidth={2} />
          </Link>

          <Link
            href="/perfil-usuario"
            onClick={onClose}
            className="eco-card rounded-2xl p-3.5 flex items-center justify-between gap-3 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl eco-inset flex items-center justify-center shrink-0 eco-text-terracota">
                <User className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <strong className="font-brand text-[16px] font-bold eco-text block">
                  Vecino con cuenta / Padrino
                </strong>
                <span className="text-[13px] eco-text-muted block">
                  Historial de pedidos y pre-registro Padrino de Caseras
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 eco-text-terracota shrink-0" strokeWidth={2} />
          </Link>
        </div>

        <div className="rounded-xl eco-inset p-3 text-[13px] eco-text-muted flex items-start gap-2">
          <ShoppingBag className="w-4 h-4 text-terracota shrink-0 mt-0.5" strokeWidth={2} />
          <span>
            Si solo quieres pedir comida para{" "}
            <strong className="eco-text font-medium">recoger en puesto (Bs 0)</strong>,
            no necesitas crear cuenta ni iniciar sesión.
          </span>
        </div>
      </div>
    </div>
  );
}
