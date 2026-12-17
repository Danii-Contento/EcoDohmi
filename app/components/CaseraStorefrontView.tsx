"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Search, ShoppingBasket } from "lucide-react";
import { CaseraProductCard } from "@/app/components/CaseraProductCard";
import { CaseraStorefrontHeader } from "@/app/components/CaseraStorefrontHeader";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickOrderModal } from "@/app/components/QuickOrderModal";
import { EcoCartDrawer } from "@/app/components/cart/EcoCartDrawer";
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
  getCategoryOption,
  inferProductCategory,
  MarketplaceCategoryKey,
  normalizeFilterText,
} from "@/app/lib/marketplaceFilters";
import { buildWhatsAppShareStoreUrl } from "@/app/lib/phone";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { CartItem, Order, Product, SolidarityStats, User } from "@/app/types/ecodohmi";

interface CaseraStorefrontViewProps {
  caseraSlug: string;
}

export function CaseraStorefrontView({ caseraSlug }: CaseraStorefrontViewProps) {
  const normalizedSlug = caseraSlug.trim().toLowerCase();
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredCasera, setFeaturedCasera] = useState<User | null>(null);
  const [buyer, setBuyer] = useState<User | null>(null);
  const [solidarityStats, setSolidarityStats] = useState<SolidarityStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [solidarityOpen, setSolidarityOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [cartUnlocked, setCartUnlocked] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  useEffect(() => {
    setCartUnlocked(hasCompletedFirstOrder());
    setCartItems(readStoredCart());
  }, []);

  const loadStore = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [prodRes, userRes, solRes] = await Promise.all([
        fetch(`/api/products?casera=${encodeURIComponent(normalizedSlug)}`, {
          cache: "no-store",
        }),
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
  }, [normalizedSlug]);

  useEffect(() => {
    void loadStore();
  }, [loadStore]);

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
          it.productId === productId ? { ...it, quantity: it.quantity + delta } : it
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

  const storeTitle =
    featuredCasera?.storeName ||
    featuredCasera?.name ||
    products[0]?.sellerName ||
    "Puesto de Casera";
  const zoneLabel = getZoneName(featuredCasera?.zoneId || products[0]?.sellerZoneId);
  const coverImage = featuredCasera?.avatarUrl || products[0]?.imageUrl || "";
  const originUrl = typeof window !== "undefined" ? window.location.origin : undefined;
  const shareUrl = buildWhatsAppShareStoreUrl({
    storeName: storeTitle,
    slug: normalizedSlug,
    zoneName: zoneLabel,
    originUrl,
  });

  const handleCopyStoreLink = async () => {
    try {
      const url = `${originUrl || ""}/puesto/${encodeURIComponent(normalizedSlug)}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const availableCategories = useMemo(() => {
    const seen = new Set<MarketplaceCategoryKey>();
    for (const p of products) seen.add(inferProductCategory(p));
    return [
      { key: "all" as const, label: "Todo" },
      ...Array.from(seen).map((cat) =>
        getCategoryOption(cat as Exclude<MarketplaceCategoryKey, "all">)
      ),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = normalizeFilterText(searchQuery);
    return products.filter((item) => {
      if (selectedCategory !== "all" && inferProductCategory(item) !== selectedCategory) {
        return false;
      }
      if (q) {
        return normalizeFilterText(`${item.name} ${item.description}`).includes(q);
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  const qtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const it of cartItems) map.set(it.productId, it.quantity);
    return map;
  }, [cartItems]);

  return (
    <div className="flex-1 w-full max-w-2xl mx-auto pb-8 flex flex-col">
      <CaseraStorefrontHeader
        storeTitle={storeTitle}
        slug={normalizedSlug}
        zoneLabel={zoneLabel}
        address={featuredCasera?.address}
        schedule={featuredCasera?.schedule}
        description={featuredCasera?.storeDescription}
        isCertified={featuredCasera?.isCertifiedCasera}
        productCount={products.length}
        coverImage={coverImage}
        shareUrl={shareUrl}
        copiedLink={copiedLink}
        onCopyLink={() => void handleCopyStoreLink()}
        availableCategories={availableCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="px-4 pt-4 space-y-4">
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

        <div className="flex items-center rounded-full eco-card px-4 focus-within:border-altiplano transition-colors duration-state-change">
          <Search className="w-4 h-4 eco-text-altiplano shrink-0 mr-2" strokeWidth={2} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Buscar en ${storeTitle}...`}
            className="flex-1 min-h-[42px] bg-transparent text-[14px] eco-text focus:outline-none"
          />
        </div>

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
          <div className="space-y-3">
            <div className="h-28 rounded-2xl eco-card animate-pulse" />
            <div className="h-28 rounded-2xl eco-card animate-pulse" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl eco-card p-6 text-center space-y-2">
            <ShoppingBasket className="w-7 h-7 mx-auto eco-text-altiplano" strokeWidth={2} />
            <h2 className="font-brand text-headline-md eco-text">
              Sin productos en esta sección
            </h2>
            <p className="text-body-md eco-text-muted">
              Prueba otra categoría o limpia tu búsqueda.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProducts.map((item) => (
              <CaseraProductCard
                key={item.id}
                product={item}
                cartUnlocked={cartUnlocked}
                cartQty={qtyByProduct.get(item.id) || 0}
                onOrderClick={(prod) => setActiveProduct(prod)}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            ))}
          </div>
        )}

        <SolidarityImpactBar
          stats={solidarityStats}
          onOpenSolidarityModal={() => setSolidarityOpen(true)}
        />
      </div>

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
    </div>
  );
}
