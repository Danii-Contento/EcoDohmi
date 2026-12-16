"use client";

import { useCallback, useEffect, useState } from "react";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  AcademyCapsuleId,
  Order,
  Product,
  User,
  WeeklySalesSummary,
} from "@/app/types/ecodohmi";

export function useCaseritaDashboard() {
  const [merchant, setMerchant] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [salesSummary, setSalesSummary] = useState<WeeklySalesSummary | null>(null);
  const [completedCapsules, setCompletedCapsules] = useState<AcademyCapsuleId[]>([]);
  const [isCertified, setIsCertified] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [togglingOpen, setTogglingOpen] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [busyKit, setBusyKit] = useState(false);
  const [busyCapsuleId, setBusyCapsuleId] = useState<AcademyCapsuleId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userRes = await fetch("/api/users", { cache: "no-store" });
      const userData = await userRes.json();
      const currentMerchant: User | null = userData.merchant ?? null;
      setMerchant(currentMerchant);

      if (!currentMerchant) {
        setProducts([]);
        setOrders([]);
        setSalesSummary(null);
        return;
      }

      const [prodRes, ordRes, casRes] = await Promise.all([
        fetch("/api/products?includeClosed=true", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/caserita", { cache: "no-store" }),
      ]);

      if (prodRes.ok) {
        const pd = await prodRes.json();
        setProducts(Array.isArray(pd.products) ? pd.products : []);
      }
      if (ordRes.ok) {
        const od = await ordRes.json();
        setOrders(Array.isArray(od.orders) ? od.orders : []);
      }
      if (casRes.ok) {
        const cd = await casRes.json();
        setSalesSummary(cd.salesSummary ?? null);
        setCompletedCapsules(cd.academy?.completedIds ?? []);
        setIsCertified(Boolean(cd.academy?.isCertifiedCasera));
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const toggleOpen = async () => {
    if (!merchant) return;
    setError(null);
    setNotice(null);
    try {
      setTogglingOpen(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "merchant_toggle_open",
          isOpen: merchant.isOpen === false,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(sanitizeUserError(data.error));
      setMerchant(data.merchant);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setTogglingOpen(false);
    }
  };

  const deleteProduct = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) return setError(sanitizeUserError(data.error));
      setProducts(Array.isArray(data.products) ? data.products : []);
      setNotice("Producto quitado de tu tienda.");
    } catch (err) {
      setError(sanitizeUserError(err));
    }
  };

  const confirmPickup = async (orderId: string, pin: string) => {
    setError(null);
    setNotice(null);
    try {
      setBusyOrderId(orderId);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "merchant_confirm_pickup", orderId, pin }),
      });
      const data = await res.json();
      if (!res.ok) return setError(sanitizeUserError(data.error));
      setNotice(data.message || "Retiro en tienda confirmado con PIN.");
      await loadDashboard();
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusyOrderId(null);
    }
  };

  const updateDigitalKit = async (paid: boolean, amountBs: number) => {
    setError(null);
    setNotice(null);
    try {
      setBusyKit(true);
      const res = await fetch("/api/caserita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_digital_kit",
          digitalKitPaid: paid,
          digitalKitAmountBs: amountBs,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(sanitizeUserError(data.error));
      setMerchant(data.merchant);
      setNotice(data.message);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusyKit(false);
    }
  };

  const toggleCapsule = async (capsuleId: AcademyCapsuleId, completed: boolean) => {
    setError(null);
    setNotice(null);
    try {
      setBusyCapsuleId(capsuleId);
      const res = await fetch("/api/caserita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_academy_capsule",
          capsuleId,
          completed,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(sanitizeUserError(data.error));
      setCompletedCapsules(data.academy?.completedIds ?? []);
      const nextCert = Boolean(data.academy?.isCertifiedCasera);
      setIsCertified(nextCert);
      setMerchant((prev) => (prev ? { ...prev, isCertifiedCasera: nextCert } : prev));
      setNotice(data.message);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusyCapsuleId(null);
    }
  };

  const logout = async () => {
    await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "merchant_logout" }),
    });
    setMerchant(null);
  };

  return {
    merchant,
    setMerchant,
    products,
    setProducts,
    orders,
    salesSummary,
    completedCapsules,
    isCertified,
    isLoading,
    togglingOpen,
    busyOrderId,
    busyKit,
    busyCapsuleId,
    notice,
    setNotice,
    error,
    loadDashboard,
    toggleOpen,
    deleteProduct,
    confirmPickup,
    updateDigitalKit,
    toggleCapsule,
    logout,
  };
}
