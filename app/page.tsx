"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LogIn, ShieldCheck, ShoppingBag } from "lucide-react";
import { AccessPortalModal } from "@/app/components/AccessPortalModal";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickOrderModal } from "@/app/components/QuickOrderModal";
import { SolidarityImpactBar } from "@/app/components/solidarity/SolidarityImpactBar";
import { SolidarityMealModal } from "@/app/components/solidarity/SolidarityMealModal";
import { QuickIntentOnboarding } from "@/app/components/welcome/QuickIntentOnboarding";
import { SwipeDishDeck } from "@/app/components/welcome/SwipeDishDeck";
import { Order, Product, SolidarityStats, User } from "@/app/types/ecodohmi";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<SolidarityStats | null>(null);
  const [buyer, setBuyer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [portalOpen, setPortalOpen] = useState(false);
  const [intentOpen, setIntentOpen] = useState(false);
  const [solidarityOpen, setSolidarityOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [prodRes, solRes, userRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/solidarity", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(Array.isArray(prodData.products) ? prodData.products : []);
      }
      if (solRes.ok) {
        const solData = await solRes.json();
        setStats(solData.stats ?? null);
      }
      if (userRes.ok) {
        const userData = await userRes.json();
        setBuyer(userData.buyer ?? null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSolidarity = useCallback(async () => {
    try {
      const res = await fetch("/api/solidarity", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats ?? null);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const swipeDishes = useMemo(() => {
    const readyFoods = products.filter(
      (p) => p.category === "Comida" || p.category === "Panadería"
    );
    return readyFoods.length > 0 ? readyFoods : products;
  }, [products]);

  const handleOrderCreated = (order: Order) => {
    setConfirmedOrder(order);
    void refreshSolidarity();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 w-full bg-altiplano text-crema border-b border-altiplano-dark shadow-card-soft">
        <div className="max-w-xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <EcoDohmiLogo variant="horizontal" inverted size="sm" />

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-crema/15 text-crema text-[13px] font-medium">
              Recoger en puesto · Bs 0
            </span>
            <button
              type="button"
              onClick={() => setPortalOpen(true)}
              className="px-3.5 min-h-[42px] rounded-xl bg-terracota hover:bg-terracota-dark text-white text-[13px] font-brand font-bold inline-flex items-center gap-1.5 transition"
            >
              <LogIn className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Ingresar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
        <SolidarityImpactBar
          stats={stats}
          onOpenSolidarityModal={() => setSolidarityOpen(true)}
        />

        {confirmedOrder && (
          <OrderConfirmationCard
            order={confirmedOrder}
            buyer={buyer}
            onBuyerRegistered={(u) => setBuyer(u)}
            onDismiss={() => setConfirmedOrder(null)}
          />
        )}

        <section aria-label="Elige qué comer hoy" className="space-y-3">
          <div className="px-1">
            <h1 className="font-brand text-2xl font-extrabold eco-text leading-tight">
              ¿Qué comemos hoy en El Alto?
            </h1>
            <p className="text-[14px] eco-text-muted">
              Desliza para elegir rápido, paga directo al QR de tu Casera y pasa a recoger sin fila.
            </p>
          </div>

          <SwipeDishDeck
            products={swipeDishes}
            isLoading={isLoading}
            onSelectDish={(dish) => setActiveProduct(dish)}
            onAlreadyKnowWhatIWant={() => setIntentOpen(true)}
          />
        </section>

        <div className="pt-1 flex justify-center">
          <Link
            href="/marketplace"
            className="w-full min-h-[48px] px-4 rounded-xl eco-card text-[14px] font-brand font-bold eco-text-altiplano inline-flex items-center justify-center gap-2 hover:border-altiplano transition"
          >
            <ShoppingBag className="w-4 h-4 text-terracota" strokeWidth={2} />
            <span>Explorar todo el Mercado del Barrio</span>
          </Link>
        </div>

        <footer className="rounded-2xl eco-card p-4 flex items-start gap-3 text-[13px] eco-text-muted">
          <ShieldCheck
            className="w-5 h-5 eco-text-altiplano shrink-0 mt-0.5"
            strokeWidth={2}
          />
          <p className="leading-relaxed">
            <strong className="eco-text font-medium">Trato directo y sin custodia:</strong>{" "}
            pagas el precio real del puesto directo al QR de tu Casera (0% comisión).
          </p>
        </footer>
      </main>

      <AccessPortalModal open={portalOpen} onClose={() => setPortalOpen(false)} />

      <QuickIntentOnboarding
        open={intentOpen}
        products={products}
        onClose={() => setIntentOpen(false)}
        onPickProduct={(dish) => setActiveProduct(dish)}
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
