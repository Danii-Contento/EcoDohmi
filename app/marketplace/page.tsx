"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Croissant,
  LayoutGrid,
  Leaf,
  LucideIcon,
  MapPin,
  Search,
  ShoppingBasket,
  Utensils,
  Wrench,
} from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { MandadoLibreModal } from "@/app/components/MandadoLibreModal";
import { MarketplaceHeroBanner } from "@/app/components/MarketplaceHeroBanner";
import { MarketplaceProductCard } from "@/app/components/MarketplaceProductCard";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickNeighborAuthModal } from "@/app/components/QuickNeighborAuthForm";
import { QuickOrderModal } from "@/app/components/QuickOrderModal";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  inferProductCategory,
  MARKETPLACE_CATEGORIES,
  MarketplaceCategoryKey,
  normalizeFilterText,
} from "@/app/lib/marketplaceFilters";
import { EL_ALTO_ZONES, getZoneName } from "@/app/lib/zonesElAlto";
import { Order, Product, User } from "@/app/types/ecodohmi";

const CATEGORY_ICONS: Record<MarketplaceCategoryKey, LucideIcon> = {
  all: LayoutGrid,
  Comida: Utensils,
  "Panadería": Croissant,
  Abarrotes: ShoppingBasket,
  Frescos: Leaf,
  Servicios: Wrench,
};

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const caseraSlug = (searchParams.get("casera") || "").trim().toLowerCase();

  const [products, setProducts] = useState<Product[]>([]);
  const [featuredCasera, setFeaturedCasera] = useState<User | null>(null);
  const [buyer, setBuyer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<MarketplaceCategoryKey>("all");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("all");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [mandadoOpen, setMandadoOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const loadMarketplace = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const productsUrl = caseraSlug
        ? `/api/products?casera=${encodeURIComponent(caseraSlug)}`
        : "/api/products";

      const [prodRes, userRes] = await Promise.all([
        fetch(productsUrl, { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
      ]);
      const prodData = await prodRes.json();
      if (!prodRes.ok) {
        setError(sanitizeUserError(prodData.error));
      } else {
        setProducts(Array.isArray(prodData.products) ? prodData.products : []);
        setFeaturedCasera(prodData.featuredCasera ?? null);
      }

      if (userRes.ok) {
        const userData = await userRes.json();
        setBuyer(userData.buyer ?? null);
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, [caseraSlug]);

  useEffect(() => {
    void loadMarketplace();
  }, [loadMarketplace]);

  const filteredProducts = useMemo(() => {
    const q = normalizeFilterText(searchQuery);
    return products.filter((item) => {
      if (selectedCategory !== "all" && inferProductCategory(item) !== selectedCategory) {
        return false;
      }
      if (!caseraSlug && selectedZoneId !== "all" && item.sellerZoneId !== selectedZoneId) {
        return false;
      }
      if (q) {
        const haystack = normalizeFilterText(
          `${item.name} ${item.description} ${item.sellerName} ${getZoneName(item.sellerZoneId)}`
        );
        return haystack.includes(q);
      }
      return true;
    });
  }, [products, selectedCategory, selectedZoneId, searchQuery, caseraSlug]);

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
        <MarketplaceHeroBanner
          caseraSlug={caseraSlug}
          featuredCasera={featuredCasera}
          products={products}
          buyer={buyer}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenMandado={() => setMandadoOpen(true)}
        />

        {confirmedOrder && (
          <OrderConfirmationCard
            order={confirmedOrder}
            onDismiss={() => setConfirmedOrder(null)}
          />
        )}

        <section aria-label="Filtros del mercado" className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2 flex items-center rounded-xl eco-input px-3">
              <Search className="w-4 h-4 eco-text-altiplano shrink-0 mr-2" strokeWidth={2} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar almuerzo, pan, abarrotes..."
                className="flex-1 min-h-[46px] bg-transparent text-[14px] eco-text focus:outline-none"
              />
            </div>

            {!caseraSlug && (
              <div className="relative flex items-center rounded-xl eco-input px-3">
                <MapPin className="w-4 h-4 text-terracota shrink-0 mr-1.5" strokeWidth={2} />
                <select
                  aria-label="Filtrar por zona de El Alto"
                  value={selectedZoneId}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                  className="flex-1 min-h-[46px] bg-transparent text-[14px] font-medium eco-text focus:outline-none"
                >
                  <option value="all">Todas las zonas</option>
                  {EL_ALTO_ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.key;
              const Icon = CATEGORY_ICONS[cat.key];
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3 min-h-[40px] rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 transition ${
                    active ? "bg-terracota text-white" : "eco-btn-ghost"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-white" : "eco-text-altiplano"
                    }`}
                    strokeWidth={2}
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="p-4 rounded-2xl eco-alert-error text-[14px] font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-72 rounded-2xl eco-card animate-pulse" />
            <div className="h-72 rounded-2xl eco-card animate-pulse" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl eco-card p-7 text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano">
              <ShoppingBasket className="w-6 h-6" strokeWidth={2} />
            </div>
            <h2 className="font-brand text-xl font-bold eco-text">
              No encontramos productos con ese filtro
            </h2>
            <p className="text-[14px] eco-text-muted">
              Prueba otra categoría, otra zona o solicita un Mandado Libre en El Alto.
            </p>
          </div>
        ) : (
          <section
            aria-label="Productos disponibles"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {filteredProducts.map((item) => (
              <MarketplaceProductCard
                key={item.id}
                product={item}
                hideStoreLink={Boolean(caseraSlug)}
                onOrderClick={(prod) => setActiveProduct(prod)}
              />
            ))}
          </section>
        )}
      </main>

      <QuickOrderModal
        product={activeProduct}
        buyer={buyer}
        onClose={() => setActiveProduct(null)}
        onOrderCreated={(order) => {
          setConfirmedOrder(order);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <MandadoLibreModal
        open={mandadoOpen}
        buyer={buyer}
        onClose={() => setMandadoOpen(false)}
        onOrderCreated={(order) => {
          setConfirmedOrder(order);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <QuickNeighborAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => setBuyer(u)}
      />
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen eco-page flex items-center justify-center p-6 text-[14px] font-medium eco-text-muted">
          Cargando Mercado del Barrio...
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
