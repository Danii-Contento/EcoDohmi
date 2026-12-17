"use client";

import React, { useMemo, useState } from "react";
import {
  Bike,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  KeyRound,
  Package,
  QrCode,
  RefreshCw,
  Store,
} from "lucide-react";
import {
  formatBs,
  formatOrderCode,
  getOrderStatusCopy,
} from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Order, User, WeeklySalesSummary } from "@/app/types/ecodohmi";

interface CaseritaOrdersTabProps {
  merchant: User;
  orders: Order[];
  salesSummary: WeeklySalesSummary | null;
  isLoading: boolean;
  busyOrderId: string | null;
  busyKit: boolean;
  onRefresh: () => void;
  onConfirmPickup: (orderId: string, pin: string) => void;
  onUpdateDigitalKit: (paid: boolean, amountBs: number) => void;
}

export function CaseritaOrdersTab({
  merchant,
  orders,
  salesSummary,
  isLoading,
  busyOrderId,
  busyKit,
  onRefresh,
  onConfirmPickup,
  onUpdateDigitalKit,
}: CaseritaOrdersTabProps) {
  const [pickupPins, setPickupPins] = useState<Record<string, string>>({});
  const [kitAmount, setKitAmount] = useState<number>(
    merchant.digitalKitAmountBs && merchant.digitalKitAmountBs >= 30
      ? merchant.digitalKitAmountBs
      : 40
  );

  const sortedOrders = useMemo(() => {
    const rank = (status: string) =>
      status === "pending_pickup" ? 0 : status === "in_transit" ? 1 : 2;
    return [...orders].sort((a, b) => {
      const diff = rank(a.status) - rank(b.status);
      if (diff !== 0) return diff;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [orders]);

  const solidarityTotalBs = useMemo(
    () =>
      orders.reduce(
        (sum, ord) => sum + Math.max(0, Number(ord.solidarityExtraBs ?? 0)),
        0
      ),
    [orders]
  );

  const weeklySalesBs = salesSummary?.grossSalesBs ?? 0;
  const completedDelivery = salesSummary?.completedDeliveryCount ?? 0;
  const completedPickup = salesSummary?.completedPickupCount ?? 0;

  return (
    <div className="space-y-4">
      {/* Tarjeta limpia de Resumen de Ventas (cero deudas semanales) */}
      <section
        aria-label="Resumen de Ventas"
        className="rounded-2xl eco-card-altiplano p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-body-sm eco-text-muted">
            <ClipboardList
              className="w-4 h-4 eco-text-altiplano shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Tus ventas esta semana (100% tuyas)</span>
          </span>
          <span className="px-3 py-0.5 rounded-full eco-alert-success text-[13px] font-medium">
            Cero deudas semanales
          </span>
        </div>

        <div>
          <p className="font-brand text-display-price eco-text-altiplano tabular-nums">
            {formatBs(weeklySalesBs)}
          </p>
          <p className="text-body-sm eco-text-muted">
            0% comisión sobre tus ventas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium tabular-nums">
            <Bike className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{completedDelivery} con envío</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-inset text-[13px] font-medium eco-text tabular-nums">
            <Store
              className="w-3.5 h-3.5 shrink-0 eco-text-altiplano"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{completedPickup} recogidos</span>
          </span>
          {solidarityTotalBs > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-card-terracota text-[13px] font-medium eco-text-terracota-ink tabular-nums">
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{formatBs(solidarityTotalBs)} Aporte Solidario</span>
            </span>
          )}
        </div>
      </section>

      {/* Kit de Alta Digital (pago único opcional Bs 30–50) */}
      <section
        aria-label="Kit de Alta Digital"
        className="rounded-2xl eco-card p-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-brand text-title-sm eco-text">
              Kit de Alta Digital (opcional, pago único Bs 30–50)
            </h3>
            <p className="text-body-sm eco-text-muted">
              Fotos iniciales, letrero QR en tu puesto y configuración asistida.
            </p>
          </div>
          {merchant.digitalKitPaid && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium tabular-nums">
              <CheckCircle2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Cubierto ({formatBs(merchant.digitalKitAmountBs || 40)})</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Monto Kit de Alta Digital"
            value={kitAmount}
            onChange={(e) => setKitAmount(Number(e.target.value))}
            disabled={busyKit}
            className="min-h-[46px] px-3 rounded-xl eco-input text-body-md font-medium tabular-nums"
          >
            <option value={30}>Bs 30</option>
            <option value={40}>Bs 40</option>
            <option value={50}>Bs 50</option>
          </select>

          <button
            type="button"
            disabled={busyKit}
            onClick={() => onUpdateDigitalKit(!merchant.digitalKitPaid, kitAmount)}
            className="min-h-[46px] px-4 rounded-full eco-btn-ghost font-brand text-[13px] font-bold disabled:opacity-60 transition duration-state-change"
          >
            {busyKit
              ? "Guardando..."
              : merchant.digitalKitPaid
              ? "Marcar como pendiente"
              : "Registrar Kit cubierto"}
          </button>
        </div>
      </section>

      {/* Lista de Pedidos con etiquetas Envío sin emisiones / Recoger en tienda */}
      <section aria-label="Mis pedidos" className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-brand text-headline-md eco-text inline-flex items-center gap-2 tabular-nums">
            <Package className="w-5 h-5 eco-text-altiplano" strokeWidth={2} aria-hidden="true" />
            <span>Pedidos ({sortedOrders.length})</span>
          </h2>
          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="px-3.5 min-h-[40px] rounded-full eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5 transition duration-state-change active:scale-[0.97]"
          >
            <RefreshCw className="w-4 h-4 eco-text-altiplano" strokeWidth={2} aria-hidden="true" />
            <span>{isLoading ? "Cargando..." : "Actualizar"}</span>
          </button>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="rounded-2xl eco-card p-6 text-center space-y-1.5">
            <p className="text-body-md font-medium eco-text">
              Aún no recibiste pedidos
            </p>
            <p className="text-body-sm eco-text-muted">
              Comparte el enlace de tu tienda por WhatsApp para recibir tus primeros pedidos.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedOrders.map((ord) => {
              const isPickup = ord.fulfillmentType === "pickup";
              const statusCopy = getOrderStatusCopy(ord.status, ord.fulfillmentType);
              const solidarityExtraBs = Number(ord.solidarityExtraBs ?? 0);
              const totalQrReceivedBs =
                ord.productSubtotalBs +
                (isPickup ? 0 : ord.deliveryFeeBs) +
                solidarityExtraBs;
              const pinVal = pickupPins[ord.id] || "";
              const isBusy = busyOrderId === ord.id;

              return (
                <article
                  key={ord.id}
                  className="relative overflow-hidden rounded-2xl eco-card p-4 flex flex-col gap-3"
                >
                  <svg
                    className="pointer-events-none absolute right-2 top-2 w-20 h-14 opacity-[0.08] eco-text-altiplano"
                    viewBox="0 0 80 56"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 50 H20 C13 43, 10 34, 10 26 C10 13, 24 4, 40 4 C56 4, 70 13, 70 26 C70 34, 67 43, 60 50 H70"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div className="relative flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium ${
                          isPickup
                            ? "bg-terracota text-white"
                            : "bg-altiplano text-crema"
                        }`}
                      >
                        {isPickup ? (
                          <Store className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Bike className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{isPickup ? "Recoger en puesto" : "Envío sin emisiones"}</span>
                      </span>
                      {ord.isSolidarityMeal && (
                        <span className="px-2.5 py-1 rounded-full eco-alert-success text-[13px] font-bold">
                          Plato Solidario
                        </span>
                      )}
                    </div>

                    <span className="font-brand text-[13px] font-bold eco-text-muted tabular-nums">
                      {formatOrderCode(ord.orderCode)} · {statusCopy.shortLabel}
                    </span>
                  </div>

                  <div className="relative flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="font-brand text-headline-md eco-text text-balance leading-snug">
                        {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                        {ord.productName}
                      </h3>
                      <p className="text-body-sm eco-text-muted">
                        Vecino: <strong className="eco-text font-medium">{ord.buyerName}</strong>
                        {!isPickup && ` · Destino: ${getZoneName(ord.destinationZoneId)}`}
                      </p>
                      {ord.specialNotes && (
                        <p className="text-body-sm eco-card-terracota eco-text-terracota-ink rounded-xl px-3 py-2 mt-1.5">
                          Nota: {ord.specialNotes}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-brand text-headline-lg eco-text-altiplano tabular-nums block">
                        +{formatBs(ord.productSubtotalBs)}
                      </span>
                      <span className="text-body-sm eco-text-muted">100% tuyos</span>
                    </div>
                  </div>

                  {/* Caja destacada de instrucción Pago Único QR */}
                  <div className="relative rounded-xl bg-crema dark:bg-[#15241B] border-2 border-terracota px-3.5 py-3 flex items-start gap-2.5 text-body-md eco-text tabular-nums">
                    <QrCode className="w-5 h-5 text-terracota shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                    {isPickup ? (
                      <span>
                        Total QR recibido:{" "}
                        <strong className="font-brand font-extrabold">
                          {formatBs(totalQrReceivedBs)}
                        </strong>
                        {solidarityExtraBs > 0 && (
                          <>
                            {" "}
                            (Pedido {formatBs(ord.productSubtotalBs)} + Extra solidario{" "}
                            <strong>{formatBs(solidarityExtraBs)}</strong> para preparar más platos hoy)
                          </>
                        )}{" "}
                        •{" "}
                        {ord.isSolidarityMeal
                          ? "Plato solidario pendiente en puesto"
                          : "El vecino pasa a recoger"}{" "}
                        (PIN:{" "}
                        <strong className="font-brand font-extrabold">
                          {ord.pickupPin || "----"}
                        </strong>
                        )
                      </span>
                    ) : (
                      <span>
                        Total QR recibido:{" "}
                        <strong className="font-brand font-extrabold">
                          {formatBs(totalQrReceivedBs)}
                        </strong>{" "}
                        • Entregar al Eco-Rider al recoger:{" "}
                        <strong className="font-brand font-extrabold">
                          {formatBs(ord.deliveryFeeBs)}
                        </strong>
                      </span>
                    )}
                  </div>

                  {/* PIN de retiro para dictar al Eco-Rider en delivery */}
                  {!statusCopy.isDelivered && !isPickup && ord.pickupPin && (
                    <div className="relative rounded-xl eco-alert-success px-4 py-3 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 font-brand text-title-sm">
                        <KeyRound className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>PIN de retiro (Eco-Rider):</span>
                      </span>
                      <span className="font-brand text-display-price tracking-[0.16em] tabular-nums">
                        {ord.pickupPin}
                      </span>
                    </div>
                  )}

                  {/* Validación directa de PIN en tienda para pickup */}
                  {!statusCopy.isDelivered && isPickup && (
                    <div className="relative rounded-xl eco-inset p-3.5 space-y-2.5">
                      <span className="inline-flex items-center gap-1.5 text-body-sm eco-text-altiplano">
                        <KeyRound className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                        <span>Valida el PIN de retiro cuando el vecino recoja:</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={pinVal}
                          onChange={(e) =>
                            setPickupPins((prev) => ({
                              ...prev,
                              [ord.id]: e.target.value.replace(/\D/g, "").slice(0, 4),
                            }))
                          }
                          placeholder="PIN 4 dígitos"
                          className="flex-1 min-h-[48px] px-3 rounded-xl eco-input font-brand text-center text-[16px] font-extrabold tracking-widest tabular-nums"
                        />
                        <button
                          type="button"
                          disabled={isBusy || pinVal.length < 4}
                          onClick={() => onConfirmPickup(ord.id, pinVal)}
                          className="min-h-[48px] px-5 rounded-full eco-btn-cta font-brand text-label-lg whitespace-nowrap active:scale-[0.98] transition duration-state-change disabled:opacity-50"
                        >
                          {isBusy ? "Validando..." : "Confirmar retiro"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
