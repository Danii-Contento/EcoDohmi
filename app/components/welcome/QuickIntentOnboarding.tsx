"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Store, X } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { normalizeFilterText } from "@/app/lib/marketplaceFilters";
import { Product } from "@/app/types/ecodohmi";

interface QuickIntentOnboardingProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onPickProduct: (product: Product) => void;
}

/**
 * Onboarding carrusel simplificado a 1 sola pregunta:
 * "Nombre de puestito o plato elegido" (con Recoger en puesto Bs 0).
 */
export function QuickIntentOnboarding({
  open,
  products,
  onClose,
  onPickProduct,
}: QuickIntentOnboardingProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = normalizeFilterText(query);
    if (!q) return products.slice(0, 5);
    return products
      .filter((p) =>
        normalizeFilterText(`${p.name} ${p.sellerName}`).includes(q)
      )
      .slice(0, 6);
  }, [products, query]);

  const sellerChips = useMemo(() => {
    const seen = new Set<string>();
    const names: string[] = [];
    for (const p of products) {
      if (p.sellerName && !seen.has(p.sellerName)) {
        seen.add(p.sellerName);
        names.push(p.sellerName);
      }
      if (names.length >= 4) break;
    }
    return names;
  }, [products]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (matches.length === 1 && clean) {
      onClose();
      onPickProduct(matches[0]);
      return;
    }
    onClose();
    router.push(
      clean ? `/marketplace?q=${encodeURIComponent(clean)}` : "/marketplace"
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="¿Qué plato o puestito buscas?"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card p-5 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
              <Store className="w-4 h-4" strokeWidth={2} />
              <span>Paso único · Recoger en puesto (Bs 0)</span>
            </span>
            <h2 className="font-brand text-xl font-extrabold eco-text mt-0.5">
              Nombre de puestito o plato elegido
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

        <div className="flex items-center rounded-xl eco-input px-3">
          <Search className="w-4 h-4 eco-text-altiplano shrink-0 mr-2" strokeWidth={2} />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej. Silpancho, Salteña, Cocina de Doña Rosa..."
            className="flex-1 min-h-[48px] bg-transparent text-[14px] eco-text focus:outline-none"
          />
        </div>

        {sellerChips.length > 0 && (
          <div className="space-y-1.5">
            <span className="block text-[13px] eco-text-muted">
              Puestos disponibles hoy:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sellerChips.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setQuery(name)}
                  className="px-3 min-h-[36px] rounded-xl eco-btn-ghost text-[13px] font-medium"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        {matches.length > 0 && (
          <div className="space-y-2">
            <span className="block text-[13px] eco-text-muted">
              Elige directo para pedir ahora:
            </span>
            <div className="space-y-1.5">
              {matches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onPickProduct(item);
                  }}
                  className="w-full rounded-xl eco-inset p-3 text-left flex items-center justify-between gap-2 hover:border-altiplano transition"
                >
                  <div className="min-w-0">
                    <strong className="font-brand text-[14px] font-bold eco-text block truncate">
                      {item.name}
                    </strong>
                    <span className="text-[13px] eco-text-muted block truncate">
                      {item.sellerName}
                    </span>
                  </div>
                  <span className="font-brand text-[14px] font-extrabold eco-text-terracota shrink-0 tabular-nums">
                    {formatBs(item.priceBs)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[50px] px-4 rounded-xl eco-btn-cta font-brand text-[15px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <span>{query.trim() ? "Buscar en el Mercado" : "Explorar todo el Mercado"}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </form>
    </div>
  );
}
