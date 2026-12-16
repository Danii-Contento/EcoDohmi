"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, LogOut, RefreshCw } from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { RiderActiveDeliveries } from "@/app/components/rider/RiderActiveDeliveries";
import { RiderAuthCard } from "@/app/components/rider/RiderAuthCard";
import { RiderAvailableList } from "@/app/components/rider/RiderAvailableList";
import { RiderBottomNav, RiderTab } from "@/app/components/rider/RiderBottomNav";
import { RiderEarningsTab } from "@/app/components/rider/RiderEarningsTab";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order, User } from "@/app/types/ecodohmi";

export default function PanelRiderPage() {
  const [rider, setRider] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<RiderTab>("disponibles");
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRiderState = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userRes = await fetch("/api/users", { cache: "no-store" });
      const userData = await userRes.json();
      const currentRider: User | null = userData.rider ?? null;
      setRider(currentRider);

      if (!currentRider) {
        setOrders([]);
        return;
      }

      const ordRes = await fetch("/api/orders", { cache: "no-store" });
      if (ordRes.ok) {
        const od = await ordRes.json();
        setOrders(Array.isArray(od.orders) ? od.orders : []);
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRiderState();
  }, [loadRiderState]);

  const availableOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.fulfillmentType === "delivery" &&
          !o.riderId &&
          o.status === "pending_pickup"
      ),
    [orders]
  );

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          rider &&
          o.fulfillmentType === "delivery" &&
          o.riderId === rider.id &&
          (o.status === "pending_pickup" || o.status === "in_transit")
      ),
    [orders, rider]
  );

  const completedOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          rider &&
          o.fulfillmentType === "delivery" &&
          o.riderId === rider.id &&
          o.status === "delivered"
      ),
    [orders, rider]
  );

  const runOrderAction = async (
    action: "accept_delivery" | "validate_pickup" | "validate_delivery",
    orderId: string,
    pin?: string
  ) => {
    setError(null);
    setNotice(null);
    try {
      setBusyId(orderId);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, orderId, ...(pin !== undefined ? { pin } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(sanitizeUserError(data.error));
        return;
      }
      setNotice(data.message || "Actualizado.");
      setOrders(Array.isArray(data.orders) ? data.orders : orders);
      setPinInputs((prev) => ({ ...prev, [orderId]: "" }));
      if (action === "accept_delivery") setActiveTab("en_curso");
      if (action === "validate_delivery") setActiveTab("ganancias");
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rider_logout" }),
    });
    setRider(null);
    setOrders([]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 pb-32 space-y-4">
        {isLoading && !rider ? (
          <div className="h-44 rounded-2xl eco-card animate-pulse" />
        ) : !rider ? (
          <RiderAuthCard onAuthenticated={() => void loadRiderState()} />
        ) : (
          <>
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-brand text-xl font-extrabold eco-text truncate">
                  {rider.name}
                </h1>
                <p className="text-[13px] eco-text-muted">
                  Eco-Rider sin emisiones · Base: {getZoneName(rider.zoneId)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void loadRiderState()}
                  aria-label="Actualizar pedidos"
                  className="w-11 h-11 rounded-xl eco-btn-ghost flex items-center justify-center"
                >
                  <RefreshCw className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="px-3.5 min-h-[44px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                  <span>Salir</span>
                </button>
              </div>
            </header>

            {notice && (
              <div className="p-3 rounded-xl eco-alert-success text-[13px] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}

            {activeTab === "disponibles" && (
              <RiderAvailableList
                orders={availableOrders}
                isLoading={isLoading}
                actionBusyId={busyId}
                onAcceptOrder={(id) => void runOrderAction("accept_delivery", id)}
              />
            )}

            {activeTab === "en_curso" && (
              <RiderActiveDeliveries
                orders={activeOrders}
                pinInputs={pinInputs}
                actionBusyId={busyId}
                onPinChange={(id, digits) =>
                  setPinInputs((prev) => ({ ...prev, [id]: digits }))
                }
                onValidatePickup={(id) =>
                  void runOrderAction("validate_pickup", id, pinInputs[id] || "")
                }
                onValidateDelivery={(id) =>
                  void runOrderAction("validate_delivery", id, pinInputs[id] || "")
                }
              />
            )}

            {activeTab === "ganancias" && (
              <RiderEarningsTab completedOrders={completedOrders} />
            )}

            <RiderBottomNav
              activeTab={activeTab}
              availableCount={availableOrders.length}
              inProgressCount={activeOrders.length}
              completedCount={completedOrders.length}
              onSelectTab={setActiveTab}
            />
          </>
        )}
      </main>
    </div>
  );
}
