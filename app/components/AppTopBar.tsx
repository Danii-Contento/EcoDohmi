"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, LogIn, ShoppingBag, Store, User } from "lucide-react";
import { AccessPortalModal } from "./AccessPortalModal";
import { EcoDohmiLogo } from "./EcoDohmiLogo";

const NAV_ITEMS = [
  { href: "/marketplace", label: "Mercado", Icon: ShoppingBag },
  { href: "/panel-caserita", label: "Casera", Icon: Store },
  { href: "/panel-rider", label: "Rider", Icon: Bike },
  { href: "/perfil-usuario", label: "Perfil", Icon: User },
];

/**
 * Barra superior en Verde Altiplano (#1E4D2B) con logotipo invertido en Crema Papel,
 * botón "Ingresar" e íconos lucide-react (strokeWidth=2). Encaje perfecto en 360px.
 */
export function AppTopBar() {
  const pathname = usePathname();
  const [portalOpen, setPortalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-altiplano text-crema border-b border-altiplano-dark shadow-card-soft">
        <div className="max-w-3xl mx-auto px-3 sm:px-4">
          <div className="py-2.5 flex items-center justify-between gap-2">
            <Link href="/" className="shrink-0" aria-label="Inicio EcoDohmi">
              <EcoDohmiLogo variant="horizontal" inverted size="sm" />
            </Link>

            <div className="flex items-center gap-1.5">
              <nav
                aria-label="Navegación principal"
                className="hidden sm:flex items-center gap-1.5"
              >
                {NAV_ITEMS.map(({ href, label, Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`px-3 min-h-[40px] rounded-xl text-[14px] font-medium inline-flex items-center gap-1.5 transition ${
                        active
                          ? "bg-terracota text-white"
                          : "text-crema/90 hover:bg-crema/10"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setPortalOpen(true)}
                className="px-3 min-h-[40px] rounded-xl bg-terracota hover:bg-terracota-dark text-white text-[13px] font-brand font-bold inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <LogIn className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Ingresar</span>
              </button>
            </div>
          </div>

          {/* Sub-barra móvil 360px integrada en Verde Altiplano (4 pestañas equilibradas >= 13px) */}
          <nav
            aria-label="Navegación móvil"
            className="sm:hidden grid grid-cols-4 gap-1 pb-2 border-t border-crema/15 pt-1.5"
          >
            {NAV_ITEMS.map(({ href, label, Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`min-h-[44px] px-1 rounded-xl text-[13px] font-medium flex flex-col items-center justify-center gap-0.5 transition ${
                    active
                      ? "bg-terracota text-white"
                      : "text-crema/90 hover:bg-crema/10"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="leading-none">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <AccessPortalModal open={portalOpen} onClose={() => setPortalOpen(false)} />
    </>
  );
}
