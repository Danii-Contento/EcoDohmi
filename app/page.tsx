"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bike, ChevronDown, ShoppingBag, Store } from "lucide-react";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";
import { OrderConfirmationCard } from "@/app/components/OrderConfirmationCard";
import { QuickOrderModal } from "@/app/components/QuickOrderModal";
import { SwipeDishDeck } from "@/app/components/welcome/SwipeDishDeck";
import { Order, Product, User } from "@/app/types/ecodohmi";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [buyer, setBuyer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [prodRes, userRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(Array.isArray(prodData.products) ? prodData.products : []);
      }
      if (userRes.ok) {
        const userData = await userRes.json();
        setBuyer(userData.buyer ?? null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const swipeDishes = useMemo(() => {
    const readyFoods = products.filter(
      (p) => p.category === "Comida" || p.category === "Panadería"
    );
    return readyFoods.length > 0 ? readyFoods : products;
  }, [products]);

  const handleOrderCreated = (order: Order) => {
    setConfirmedOrder(order);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 w-full bg-altiplano text-crema border-b border-altiplano-dark">
        <div className="relative max-w-md mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <EcoDohmiLogo variant="horizontal" inverted size="sm" />

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="px-4 min-h-[38px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-crema text-[13px] font-brand font-bold inline-flex items-center gap-1.5 transition duration-state-change ease-state-change active:scale-[0.97]"
          >
            <span>Ingresar</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform duration-state-change ${
                menuOpen ? "rotate-180" : ""
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-40"
              />
              <div
                role="menu"
                aria-label="Opciones de ingreso"
                className="absolute right-4 top-full mt-2 w-64 rounded-2xl eco-card p-1.5 shadow-card-lift z-50 flex flex-col gap-1"
              >
                <Link
                  href="/marketplace"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <ShoppingBag
                    className="w-4 h-4 text-terracota shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Ir al mercado
                  </span>
                </Link>

                <Link
                  href="/panel-caserita"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <Store
                    className="w-4 h-4 eco-text-altiplano shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Entrar a tu puestito
                  </span>
                </Link>

                <Link
                  href="/panel-rider"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-3.5 min-h-[44px] rounded-xl hover:bg-crema dark:hover:bg-[#15241B] inline-flex items-center gap-2.5 transition-colors duration-state-change"
                >
                  <Bike
                    className="w-4 h-4 eco-text-altiplano shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="font-brand text-[14px] font-bold eco-text">
                    Comenzar a repartir
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-[400px] mx-auto px-4 py-4 flex flex-col justify-center">
        {confirmedOrder ? (
          <OrderConfirmationCard
            order={confirmedOrder}
            buyer={buyer}
            onBuyerRegistered={(u) => setBuyer(u)}
            onDismiss={() => setConfirmedOrder(null)}
          />
        ) : (
          <SwipeDishDeck
            products={swipeDishes}
            isLoading={isLoading}
            onSelectDish={(dish) => setActiveProduct(dish)}
          />
        )}
      </main>

      <QuickOrderModal
        product={activeProduct}
        buyer={buyer}
        onClose={() => setActiveProduct(null)}
        onOrderCreated={handleOrderCreated}
      />
    </div>
  );
}
