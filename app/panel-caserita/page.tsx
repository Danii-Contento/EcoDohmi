"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  LogOut,
  Package,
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

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
        {dash.isLoading && !dash.merchant ? (
          <div className="h-48 rounded-2xl eco-card animate-pulse" />
        ) : !dash.merchant ? (
          <CaseritaAuthCard onAuthenticated={() => void dash.loadDashboard()} />
        ) : (
          <>
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-brand text-xl sm:text-2xl font-extrabold eco-text truncate">
                  {dash.merchant.storeName || dash.merchant.name}
                </h1>
                <p className="text-[13px] eco-text-muted truncate">
                  {dash.merchant.name} · 0% comisión sobre tus ventas
                </p>
              </div>
              <button
                type="button"
                onClick={() => void dash.logout()}
                className="px-3.5 min-h-[44px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0"
              >
                <LogOut className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                <span>Salir</span>
              </button>
            </header>

            {dash.notice && (
              <div className="p-3 rounded-xl eco-alert-success text-[13px] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{dash.notice}</span>
              </div>
            )}
            {dash.error && (
              <div
                role="alert"
                className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{dash.error}</span>
              </div>
            )}

            <nav aria-label="Pestañas de Casera" className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("tienda")}
                className={`min-h-[54px] px-2 py-2 rounded-xl text-[13px] font-medium flex flex-col items-center justify-center gap-1 transition ${
                  activeTab === "tienda"
                    ? "bg-terracota text-white"
                    : "eco-btn-ghost"
                }`}
              >
                <Store
                  className={`w-4 h-4 ${
                    activeTab === "tienda" ? "text-white" : "eco-text-altiplano"
                  }`}
                  strokeWidth={2}
                />
                <span>Mi Tienda</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pedidos")}
                className={`min-h-[54px] px-2 py-2 rounded-xl text-[13px] font-medium flex flex-col items-center justify-center gap-1 transition tabular-nums ${
                  activeTab === "pedidos"
                    ? "bg-terracota text-white"
                    : "eco-btn-ghost"
                }`}
              >
                <Package
                  className={`w-4 h-4 ${
                    activeTab === "pedidos" ? "text-white" : "eco-text-altiplano"
                  }`}
                  strokeWidth={2}
                />
                <span>Pedidos ({pendingOrdersCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("academia")}
                className={`min-h-[54px] px-2 py-2 rounded-xl text-[13px] font-medium flex flex-col items-center justify-center gap-1 transition tabular-nums ${
                  activeTab === "academia"
                    ? "bg-terracota text-white"
                    : "eco-btn-ghost"
                }`}
              >
                <BookOpen
                  className={`w-4 h-4 ${
                    activeTab === "academia" ? "text-white" : "eco-text-altiplano"
                  }`}
                  strokeWidth={2}
                />
                <span>Aprende ({dash.completedCapsules.length}/4)</span>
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
