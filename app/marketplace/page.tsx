"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ShoppingBasket } from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { CaseraStorefrontView } from "@/app/components/CaseraStorefrontView";
import { EcoCartDrawer } from "@/app/components/cart/EcoCartDrawer";
import { MandadoLibreModal } from "@/app/components/MandadoLibreModal";
import { MarketplaceFeaturedCaseras } from "@/app/components/MarketplaceFeaturedCaseras";
import { MarketplaceFiltersBar } from "@/app/components/MarketplaceFiltersBar";
import { MarketplaceHeroBanner } from "@/app/components/MarketplaceHeroBanner";
import { MarketplaceProductCard } from "@/app/components/MarketplaceProductCard";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickOrderModal } from "@/app/components/QuickOrderModal";
import { SolidarityImpactBar } from "@/app/components/solidarity/SolidarityImpactBar";
import { SolidarityMealModal } from "@/app/components/solidarity/SolidarityMealModal";
import {
  hasCompletedFirstOrder,
  markFirstOrderCompleted,
  readStoredCart,
  toCartItem,
  writeStoredCart,
} from "@/app/lib/cartStorage";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  inferProductCategory,
  MARKETPLACE_CATEGORIES,
  MarketplaceCategoryKey,
  normalizeFilterText,
} from "@/app/lib/marketplaceFilters";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { CartItem, Order, Product, SolidarityStats, User } from "@/app/types/ecodohmi";

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const caseraSlug = (searchParams.get("casera") || "").trim().toLowerCase();
  const initialQuery = (searchParams.get("q") || "").trim();

  const [products, setProducts] = useState<Product[]>([]);
  const [buyer, setBuyer] = useState<User | null>(null);
  const [solidarityStats, setSolidarityStats] = useState<SolidarityStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] =
    useState<MarketplaceCategoryKey>("all");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("all");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [mandadoOpen, setMandadoOpen] = useState(false);
  const [solidarityOpen, setSolidarityOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [cartUnlocked, setCartUnlocked] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  useEffect(() => {
    setCartUnlocked(hasCompletedFirstOrder());
    setCartItems(readStoredCart());
  }, []);

  useEffect(() => {
    if (initialQuery) setSearchQuery(initialQuery);
  }, [initialQuery]);

  const loadMarketplace = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [prodRes, userRes, solRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/solidarity", { cache: "no-store" }),
      ]);
      const prodData = await prodRes.json();
      if (!prodRes.ok) {
        setError(sanitizeUserError(prodData.error));
      } else {
        setProducts(Array.isArray(prodData.products) ? prodData.products : []);
      }

      if (userRes.ok) {
        const userData = await userRes.json();
        setBuyer(userData.buyer ?? null);
        if (userData.buyer) setCartUnlocked(true);
      }

      if (solRes.ok) {
        const solData = await solRes.json();
        setSolidarityStats(solData.stats ?? null);
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSolidarity = useCallback(async () => {
    try {
      const res = await fetch("/api/solidarity", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSolidarityStats(data.stats ?? null);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!caseraSlug) {
      void loadMarketplace();
    }
  }, [caseraSlug, loadMarketplace]);

  const handleAddToCart = (product: Product) => {
    setCartNotice(null);
    setCartItems((prev) => {
      if (prev.length > 0 && prev[0].sellerId !== product.sellerId) {
        const replaced = [toCartItem(product, 1)];
        writeStoredCart(replaced);
        setCartNotice(
          `Iniciamos carrito nuevo con ${product.sellerName} (1 pago QR por puesto).`
        );
        return replaced;
      }
      const existing = prev.find((it) => it.productId === product.id);
      const next = existing
        ? prev.map((it) =>
            it.productId === product.id
              ? { ...it, quantity: Math.min(20, it.quantity + 1) }
              : it
          )
        : [...prev, toCartItem(product, 1)];
      writeStoredCart(next);
      return next;
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCartItems((prev) => {
      const next = prev
        .map((it) =>
          it.productId === productId
            ? { ...it, quantity: it.quantity + delta }
            : it
        )
        .filter((it) => it.quantity > 0);
      writeStoredCart(next);
      return next;
    });
  };

  const handleOrderCreated = (order: Order) => {
    markFirstOrderCompleted();
    setCartUnlocked(true);
    setConfirmedOrder(order);
    void refreshSolidarity();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredProducts = useMemo(() => {
    const q = normalizeFilterText(searchQuery);
    return products.filter((item) => {
      if (selectedCategory !== "all" && inferProductCategory(item) !== selectedCategory) {
        return false;
      }
      if (selectedZoneId !== "all" && item.sellerZoneId !== selectedZoneId) {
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
  }, [products, selectedCategory, selectedZoneId, searchQuery]);

  const groupedByCategory = useMemo(() => {
    return MARKETPLACE_CATEGORIES.filter((c) => c.key !== "all")
      .map((cat) => ({
        key: cat.key,
        label: cat.label,
        items: filteredProducts.filter((p) => inferProductCategory(p) === cat.key),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredProducts]);

  if (caseraSlug) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppTopBar />
        <CaseraStorefrontView caseraSlug={caseraSlug} />
      </div>
    );
  }

  const showGroupedRows = selectedCategory === "all" && !searchQuery.trim();

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-4 pb-8 flex flex-col gap-4">
        <MarketplaceHeroBanner buyer={buyer} searchQuery={searchQuery} selectedZoneId={selectedZoneId} onSearchChange={setSearchQuery} onZoneChange={setSelectedZoneId} onOpenMandado={() => setMandadoOpen(true)} />
        <MarketplaceFiltersBar selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory} />
        <SolidarityImpactBar stats={solidarityStats} onOpenSolidarityModal={() => setSolidarityOpen(true)} />

        <MarketplaceFeaturedCaseras products={products} />

        {confirmedOrder && (
          <OrderConfirmationCard
            order={confirmedOrder}
            buyer={buyer}
            onBuyerRegistered={(u) => {
              setBuyer(u);
              setCartUnlocked(true);
            }}
            onDismiss={() => setConfirmedOrder(null)}
          />
        )}

        {cartNotice && (
          <div className="p-3 rounded-2xl eco-alert-success text-[13px] font-medium">
            {cartNotice}
          </div>
        )}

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
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            <div className="h-44 rounded-2xl eco-card animate-pulse" />
            <div className="h-44 rounded-2xl eco-card animate-pulse" />
            <div className="h-44 rounded-2xl eco-card animate-pulse" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl eco-card p-6 text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl eco-inset flex items-center justify-center eco-text-altiplano">
              <ShoppingBasket className="w-6 h-6" strokeWidth={2} />
            </div>
            <h2 className="font-brand text-headline-md eco-text">
              No encontramos productos con ese filtro
            </h2>
            <p className="text-body-md eco-text-muted">
              Prueba otra categoría, otra zona o solicita un Mandado Libre en El Alto.
            </p>
          </div>
        ) : showGroupedRows ? (
          <div className="space-y-5">
            {groupedByCategory.map((group) => (
              <section key={group.key} aria-label={group.label} className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <h2 className="font-brand text-headline-md eco-text shrink-0">
                    {group.label}
                  </h2>
                  <div className="flex-1 h-px bg-arena dark:bg-altiplano/60" />
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(group.key)}
                    className="text-body-sm eco-text-altiplano hover:underline shrink-0"
                  >
                    Ver
                  </button>
                </div>

                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-3 md:grid-cols-4 sm:gap-3.5">
                  {group.items.map((item) => (
                    <div key={item.id} className="w-[138px] shrink-0 sm:w-auto">
                      <MarketplaceProductCard
                        product={item}
                        cartUnlocked={cartUnlocked}
                        onOrderClick={(prod) => setActiveProduct(prod)}
                        onAddToCart={handleAddToCart}
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section aria-label="Resultados del mercado" className="space-y-2.5">
            <div className="flex items-center gap-3">
              <h2 className="font-brand text-headline-md eco-text shrink-0">
                {selectedCategory === "all" ? "Resultados" : selectedCategory}
              </h2>
              <div className="flex-1 h-px bg-arena dark:bg-altiplano/60" />
              <span className="text-body-sm eco-text-muted tabular-nums shrink-0">
                {filteredProducts.length}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredProducts.map((item) => (
                <MarketplaceProductCard
                  key={item.id}
                  product={item}
                  cartUnlocked={cartUnlocked}
                  onOrderClick={(prod) => setActiveProduct(prod)}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <EcoCartDrawer
        items={cartItems}
        buyer={buyer}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => { writeStoredCart([]); setCartItems([]); }}
        onOrderCreated={handleOrderCreated}
      />
      <QuickOrderModal product={activeProduct} buyer={buyer} onClose={() => setActiveProduct(null)} onOrderCreated={handleOrderCreated} />
      <SolidarityMealModal open={solidarityOpen} products={products} buyer={buyer} onClose={() => setSolidarityOpen(false)} onOrderCreated={handleOrderCreated} />
      <MandadoLibreModal open={mandadoOpen} buyer={buyer} onClose={() => setMandadoOpen(false)} onOrderCreated={handleOrderCreated} />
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
