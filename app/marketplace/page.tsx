"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ShoppingBasket } from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { EcoCartDrawer } from "@/app/components/cart/EcoCartDrawer";
import { MandadoLibreModal } from "@/app/components/MandadoLibreModal";
import { MarketplaceFiltersBar } from "@/app/components/MarketplaceFiltersBar";
import { MarketplaceHeroBanner } from "@/app/components/MarketplaceHeroBanner";
import { MarketplaceProductCard } from "@/app/components/MarketplaceProductCard";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickNeighborAuthModal } from "@/app/components/QuickNeighborAuthForm";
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
  const [featuredCasera, setFeaturedCasera] = useState<User | null>(null);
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
  const [authModalOpen, setAuthModalOpen] = useState(false);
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
      const productsUrl = caseraSlug
        ? `/api/products?casera=${encodeURIComponent(caseraSlug)}`
        : "/api/products";

      const [prodRes, userRes, solRes] = await Promise.all([
        fetch(productsUrl, { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/solidarity", { cache: "no-store" }),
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
        if (userData.buyer) {
          setCartUnlocked(true);
        }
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
  }, [caseraSlug]);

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
    void loadMarketplace();
  }, [loadMarketplace]);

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

        <SolidarityImpactBar
          stats={solidarityStats}
          onOpenSolidarityModal={() => setSolidarityOpen(true)}
        />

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
          <div className="p-3 rounded-xl eco-alert-success text-[13px] font-medium">
            {cartNotice}
          </div>
        )}

        <MarketplaceFiltersBar
          caseraSlug={caseraSlug}
          searchQuery={searchQuery}
          selectedZoneId={selectedZoneId}
          selectedCategory={selectedCategory}
          onSearchChange={setSearchQuery}
          onZoneChange={setSelectedZoneId}
          onCategoryChange={setSelectedCategory}
        />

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
                cartUnlocked={cartUnlocked}
                onOrderClick={(prod) => setActiveProduct(prod)}
                onAddToCart={handleAddToCart}
              />
            ))}
          </section>
        )}
      </main>

      <EcoCartDrawer
        items={cartItems}
        buyer={buyer}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => {
          writeStoredCart([]);
          setCartItems([]);
        }}
        onOrderCreated={handleOrderCreated}
      />

      <QuickOrderModal
        product={activeProduct}
        buyer={buyer}
        onClose={() => setActiveProduct(null)}
        onOrderCreated={handleOrderCreated}
      />

      <SolidarityMealModal
        open={solidarityOpen}
        products={products}
        buyer={buyer}
        onClose={() => setSolidarityOpen(false)}
        onOrderCreated={handleOrderCreated}
      />

      <MandadoLibreModal
        open={mandadoOpen}
        buyer={buyer}
        onClose={() => setMandadoOpen(false)}
        onOrderCreated={handleOrderCreated}
      />

      <QuickNeighborAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => {
          setBuyer(u);
          setCartUnlocked(true);
        }}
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
