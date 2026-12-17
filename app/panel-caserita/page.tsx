"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  LogOut,
  Package,
  ShieldCheck,
  Store,
} from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { CaseritaAcademyTab } from "@/app/components/caserita/CaseritaAcademyTab";
import { CaseritaAuthCard } from "@/app/components/caserita/CaseritaAuthCard";
import { CaseritaOrdersTab } from "@/app/components/caserita/CaseritaOrdersTab";
import { CaseritaSettingsModal } from "@/app/components/caserita/CaseritaSettingsModal";
import { CaseritaStoreTab } from "@/app/components/caserita/CaseritaStoreTab";
import { QuickProductModal } from "@/app/components/caserita/QuickProductModal";
import { useCaseritaDashboard } from "@/app/components/caserita/useCaseritaDashboard";
import { Product } from "@/app/types/ecodohmi";

type CaseritaTab = "tienda" | "pedidos" | "academia";

export default function PanelCaseritaPage() {
  const dash = useCaseritaDashboard();
  const [activeTab, setActiveTab] = useState<CaseritaTab>("tienda");
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const pendingOrdersCount = dash.orders.filter(
    (o) => o.status !== "delivered"
  ).length;
  const isStoreOpen = dash.merchant?.isOpen !== false;

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-4 pb-8 flex flex-col gap-4">
        {dash.isLoading && !dash.merchant ? (
          <div className="h-48 rounded-2xl eco-card animate-pulse" />
        ) : !dash.merchant ? (
          <CaseritaAuthCard onAuthenticated={() => void dash.loadDashboard()} />
        ) : (
          <>
            <header className="relative overflow-hidden rounded-2xl bg-altiplano text-crema px-4 py-4 shadow-card-soft flex flex-col gap-3">
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.08]"
                viewBox="0 0 390 120"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <path
                  d="M70 118 C70 46, 126 12, 195 12 C264 12, 320 46, 320 118"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  {dash.merchant.avatarUrl ? (
                    <div className="w-12 h-12 rounded-full border-2 border-white/30 bg-white p-0.5 shrink-0 overflow-hidden">
                      <img
                        src={dash.merchant.avatarUrl}
                        alt={dash.merchant.storeName || dash.merchant.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full border-2 border-white/30 bg-soft-moss text-altiplano flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h1 className="font-brand text-headline-lg text-white truncate">
                      {dash.merchant.storeName || dash.merchant.name}
                    </h1>
                    <p className="inline-flex items-center gap-1.5 text-[13px] text-crema/90 truncate max-w-full">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span className="truncate">
                        {dash.merchant.name} • 0% comisión
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void dash.logout()}
                  className="px-3.5 min-h-[38px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-crema text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors duration-state-change"
                >
                  <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Salir</span>
                </button>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isStoreOpen}
                disabled={dash.togglingOpen}
                onClick={() => void dash.toggleOpen()}
                className="relative w-full min-h-[48px] px-4 py-2 rounded-full bg-white/15 hover:bg-white/20 border border-white/25 flex items-center justify-between gap-2 transition-colors duration-state-change disabled:opacity-60"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isStoreOpen ? "bg-soft-moss" : "bg-arena"
                    }`}
                  />
                  <span className="font-brand text-title-sm text-white">
                    {isStoreOpen ? "Tienda Abierta" : "Tienda Cerrada"}
                  </span>
                </span>
                <span
                  className={`w-12 h-7 rounded-full p-1 flex items-center transition-colors duration-state-change ${
                    isStoreOpen
                      ? "bg-terracota justify-end"
                      : "bg-muted-stone justify-start"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white" />
                </span>
              </button>
            </header>

            {dash.notice && (
              <div className="p-3 rounded-2xl eco-alert-success text-[13px] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{dash.notice}</span>
              </div>
            )}
            {dash.error && (
              <div
                role="alert"
                className="p-3 rounded-2xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{dash.error}</span>
              </div>
            )}

            <nav
              aria-label="Pestañas de Casera"
              className="rounded-2xl eco-card p-1.5 grid grid-cols-3 gap-1.5"
            >
              <button
                type="button"
                onClick={() => setActiveTab("tienda")}
                className="min-h-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors duration-state-change"
              >
                <span
                  className={`inline-flex items-center justify-center px-3 py-0.5 rounded-full ${
                    activeTab === "tienda"
                      ? "bg-terracota-tint dark:bg-terracota/25 text-terracota"
                      : "eco-text-muted"
                  }`}
                >
                  <Store className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span
                  className={`text-[13px] ${
                    activeTab === "tienda"
                      ? "font-brand font-bold eco-text-terracota-ink"
                      : "font-medium eco-text-muted"
                  }`}
                >
                  Mi Tienda
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pedidos")}
                className="min-h-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors duration-state-change tabular-nums"
              >
                <span
                  className={`inline-flex items-center justify-center px-3 py-0.5 rounded-full ${
                    activeTab === "pedidos"
                      ? "bg-terracota-tint dark:bg-terracota/25 text-terracota"
                      : "eco-text-muted"
                  }`}
                >
                  <Package className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span
                  className={`text-[13px] ${
                    activeTab === "pedidos"
                      ? "font-brand font-bold eco-text-terracota-ink"
                      : "font-medium eco-text-muted"
                  }`}
                >
                  Pedidos ({pendingOrdersCount})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("academia")}
                className="min-h-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors duration-state-change tabular-nums"
              >
                <span
                  className={`inline-flex items-center justify-center px-3 py-0.5 rounded-full ${
                    activeTab === "academia"
                      ? "bg-terracota-tint dark:bg-terracota/25 text-terracota"
                      : "eco-text-muted"
                  }`}
                >
                  <BookOpen className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span
                  className={`text-[13px] ${
                    activeTab === "academia"
                      ? "font-brand font-bold eco-text-terracota-ink"
                      : "font-medium eco-text-muted"
                  }`}
                >
                  Aprende ({dash.completedCapsules.length}/4)
                </span>
              </button>
            </nav>

            {activeTab === "tienda" && (
              <CaseritaStoreTab
                merchant={{ ...dash.merchant, isCertifiedCasera: dash.isCertified }}
                products={dash.products}
                isLoadingData={dash.isLoading}
                isTogglingOpen={dash.togglingOpen}
                onToggleStoreOpen={() => void dash.toggleOpen()}
                onOpenConfig={() => setSettingsOpen(true)}
                onOpenCreateProduct={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                onOpenEditProduct={(item) => {
                  setEditingProduct(item);
                  setProductModalOpen(true);
                }}
                onDeleteProduct={(id) => void dash.deleteProduct(id)}
              />
            )}

            {activeTab === "pedidos" && (
              <CaseritaOrdersTab
                merchant={dash.merchant}
                orders={dash.orders}
                salesSummary={dash.salesSummary}
                isLoading={dash.isLoading}
                busyOrderId={dash.busyOrderId}
                busyKit={dash.busyKit}
                onRefresh={() => void dash.loadDashboard()}
                onConfirmPickup={(id, pin) => void dash.confirmPickup(id, pin)}
                onUpdateDigitalKit={(paid, amt) => void dash.updateDigitalKit(paid, amt)}
              />
            )}

            {activeTab === "academia" && (
              <CaseritaAcademyTab
                completedIds={dash.completedCapsules}
                isCertifiedCasera={dash.isCertified}
                busyCapsuleId={dash.busyCapsuleId}
                onToggleCapsule={(id, next) => void dash.toggleCapsule(id, next)}
              />
            )}

            <QuickProductModal
              open={productModalOpen}
              editingProduct={editingProduct}
              storeName={dash.merchant.storeName || dash.merchant.name}
              onClose={() => setProductModalOpen(false)}
              onSaved={(next) => {
                dash.setProducts(next);
                dash.setNotice("Producto guardado en tu vitrina.");
              }}
            />

            <CaseritaSettingsModal
              open={settingsOpen}
              merchant={dash.merchant}
              onClose={() => setSettingsOpen(false)}
              onUpdated={(updated) => {
                dash.setMerchant(updated);
                dash.setNotice("Datos de tu puesto actualizados.");
              }}
            />
          </>
        )}
      </main>
    </div>
  );
}
