"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  KeyRound,
  LogOut,
  MessageCircle,
  RefreshCw,
  Save,
} from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { QuickNeighborAuthForm } from "@/app/components/QuickNeighborAuthForm";
import { ThemeToggleSetting } from "@/app/components/ThemeToggleSetting";
import { VisitOnboardingApplicationCard } from "@/app/components/VisitOnboardingApplicationCard";
import {
  formatBs,
  formatOrderCode,
  getOrderStatusCopy,
  sanitizeUserError,
} from "@/app/lib/friendlyCopy";
import { buildWhatsAppCheckoutUrl, formatBolivianPhoneDisplay } from "@/app/lib/phone";
import {
  DEFAULT_EL_ALTO_ZONE_ID,
  EL_ALTO_ZONES,
  getZoneName,
} from "@/app/lib/zonesElAlto";
import { Order, User } from "@/app/types/ecodohmi";

export default function PerfilUsuarioPage() {
  const [buyer, setBuyer] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [nameInput, setNameInput] = useState("");
  const [zoneId, setZoneId] = useState(DEFAULT_EL_ALTO_ZONE_ID);
  const [addressInput, setAddressInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userRes = await fetch("/api/users", { cache: "no-store" });
      const userData = await userRes.json();
      const loadedBuyer: User | null = userData.buyer ?? null;
      setBuyer(loadedBuyer);

      if (loadedBuyer) {
        setNameInput(loadedBuyer.name || "");
        setZoneId(loadedBuyer.zoneId || DEFAULT_EL_ALTO_ZONE_ID);
        setAddressInput(loadedBuyer.deliveryAddress || loadedBuyer.address || "");

        const ordRes = await fetch("/api/orders", { cache: "no-store" });
        if (ordRes.ok) {
          const ordData = await ordRes.json();
          setOrders(Array.isArray(ordData.orders) ? ordData.orders : []);
        }
      } else {
        setOrders([]);
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      setSaving(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "buyer_update_profile",
          name: nameInput.trim(),
          zoneId,
          deliveryAddress: addressInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(sanitizeUserError(data.error));
        return;
      }
      setBuyer(data.buyer);
      setNotice("Tus datos de entrega se guardaron correctamente.");
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "buyer_logout" }),
    });
    setBuyer(null);
    setOrders([]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-4 py-5 space-y-5">
        {isLoading ? (
          <div className="h-44 rounded-2xl eco-card animate-pulse" />
        ) : !buyer ? (
          <div className="space-y-4">
            <div className="rounded-2xl eco-card p-5 sm:p-6">
              <QuickNeighborAuthForm
                title="Mi Perfil de Vecino"
                subtitle="Entra con tu WhatsApp y PIN de 4 números para ver tus pedidos o postularte como Padrino de Caseras."
                onAuthenticated={() => void loadData()}
              />
            </div>
            <ThemeToggleSetting />
          </div>
        ) : (
          <>
            <section className="rounded-2xl eco-card-altiplano p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[13px] font-medium eco-text-altiplano block">
                    Vecino en El Alto
                  </span>
                  <h1 className="font-brand text-2xl font-extrabold eco-text">
                    {buyer.name}
                  </h1>
                  <p className="text-[13px] eco-text-muted tabular-nums">
                    {formatBolivianPhoneDisplay(buyer.phone)} · {getZoneName(buyer.zoneId)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="px-3.5 min-h-[44px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                  <span>Salir</span>
                </button>
              </div>

              {/* Dinámica Social de Platos Solidarios (en lugar de puntos de bonificación) */}
              <div className="rounded-2xl eco-inset p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[14px] font-brand font-bold eco-text-altiplano">
                    <HeartHandshake className="w-4 h-4 text-terracota" strokeWidth={2} />
                    <span>Platos Solidarios en El Alto</span>
                  </div>
                  <p className="text-[13px] eco-text-muted leading-snug">
                    Cada plato solidario o extra va directo al QR de la Casera para apoyar a más vecinos.
                  </p>
                </div>
                <Link
                  href="/marketplace"
                  className="px-3.5 min-h-[42px] rounded-xl eco-btn-cta font-brand text-[13px] font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <span>Apoyar</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
              </div>
            </section>

            {/* Pre-registro y horario de visita como Padrino de Caseras (exclusivo usuarios registrados) */}
            <div id="padrino">
              <VisitOnboardingApplicationCard role="padrino" user={buyer} />
            </div>

            {/* Mis Pedidos */}
            <section className="rounded-2xl eco-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-brand text-xl font-extrabold eco-text tabular-nums">
                  Mis Pedidos ({orders.length})
                </h2>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="px-3.5 min-h-[44px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                  <span>Actualizar</span>
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl eco-inset p-6 text-center space-y-3">
                  <p className="text-[14px] font-medium eco-text">
                    Aún no hiciste pedidos con esta cuenta.
                  </p>
                  <Link
                    href="/marketplace"
                    className="inline-flex items-center justify-center gap-1.5 px-5 min-h-[48px] rounded-xl eco-btn-cta text-[14px] font-brand font-bold"
                  >
                    <span>Ir al Mercado del Barrio</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const isPickup = ord.fulfillmentType === "pickup";
                    const statusCopy = getOrderStatusCopy(
                      ord.status,
                      ord.fulfillmentType
                    );
                    const visiblePin = isPickup ? ord.pickupPin : ord.deliveryPin;
                    const waUrl = buildWhatsAppCheckoutUrl({
                      orderCode: formatOrderCode(ord.orderCode),
                      orderType: ord.orderType,
                      productName: ord.productName,
                      quantity: ord.quantity,
                      productSubtotalBs: ord.productSubtotalBs,
                      deliveryFeeBs: ord.deliveryFeeBs,
                      referenceCapBs: ord.referenceCapBs,
                      fulfillmentType: ord.fulfillmentType,
                      paymentMethod: ord.paymentMethod,
                      sellerName: ord.sellerName,
                      originZoneId: ord.originZoneId,
                      destinationZoneId: ord.destinationZoneId,
                      pickupAddress: ord.pickupAddress,
                      deliveryAddress: ord.deliveryAddress,
                      buyerName: ord.buyerName,
                      buyerPhone: ord.buyerPhone,
                      securityPin: visiblePin,
                    });

                    return (
                      <article
                        key={ord.id}
                        className="rounded-2xl eco-inset p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="font-brand text-[13px] font-bold eco-text-altiplano tabular-nums block">
                              {formatOrderCode(ord.orderCode)} · {statusCopy.label}
                            </span>
                            <h3 className="font-brand text-[16px] font-bold eco-text">
                              {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                              {ord.productName}
                            </h3>
                            <p className="text-[13px] eco-text-muted tabular-nums">
                              {ord.sellerName} ·{" "}
                              {isPickup
                                ? "Recoger en tienda (Bs 0)"
                                : `Envío sin emisiones (${formatBs(ord.deliveryFeeBs)})`}
                            </p>
                          </div>

                          {ord.productSubtotalBs > 0 && (
                            <span className="font-brand text-lg font-extrabold eco-text tabular-nums">
                              {formatBs(ord.productSubtotalBs + (isPickup ? 0 : ord.deliveryFeeBs))}
                            </span>
                          )}
                        </div>

                        {!statusCopy.isDelivered && visiblePin && (
                          <div className="rounded-xl eco-pin-box p-3 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium">
                              <KeyRound className="w-4 h-4 text-terracota" strokeWidth={2} />
                              <span>
                                {isPickup ? "PIN de retiro en tienda:" : "Tu PIN de entrega:"}
                              </span>
                            </span>
                            <span className="text-2xl font-extrabold tracking-widest eco-pin-digits">
                              {visiblePin}
                            </span>
                          </div>
                        )}

                        {!statusCopy.isDelivered && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota hover:underline"
                          >
                            <MessageCircle className="w-4 h-4" strokeWidth={2} />
                            <span>Reenviar resumen por WhatsApp</span>
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Datos de entrega */}
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl eco-card p-5 space-y-3.5"
            >
              <h2 className="font-brand text-lg font-bold eco-text">
                Mi dirección predeterminada en El Alto
              </h2>

              {notice && (
                <div className="p-3 rounded-xl eco-alert-success text-[13px] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{notice}</span>
                </div>
              )}
              {error && (
                <div className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{error}</span>
                </div>
              )}

              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Tu nombre"
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
              />

              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
              >
                {EL_ALTO_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} ({z.district})
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Referencia textual (calle, puerta, esquina)"
                className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] rounded-xl eco-btn-primary text-[14px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Save className="w-4 h-4" strokeWidth={2} />
                <span>{saving ? "Guardando..." : "Guardar datos"}</span>
              </button>
            </form>

            <ThemeToggleSetting />
          </>
        )}
      </main>
    </div>
  );
}
