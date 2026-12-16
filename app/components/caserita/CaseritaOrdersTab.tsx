"use client";

import React, { useMemo, useState } from "react";
import {
  Bike,
  CheckCircle2,
  ClipboardList,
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

  const weeklySalesBs = salesSummary?.grossSalesBs ?? 0;
  const completedDelivery = salesSummary?.completedDeliveryCount ?? 0;
  const completedPickup = salesSummary?.completedPickupCount ?? 0;

  return (
    <div className="space-y-4">
      {/* Tarjeta limpia de Resumen de Ventas (cero deudas semanales) */}
      <section
        aria-label="Resumen de Ventas"
        className="rounded-2xl eco-card-altiplano p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
            <ClipboardList className="w-4 h-4" strokeWidth={2} />
            <span>Resumen de Ventas · Esta semana</span>
          </span>
          <span className="px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium">
            Cero deudas semanales
          </span>
        </div>

        <p className="font-brand text-2xl font-extrabold eco-text leading-snug tabular-nums">
          Vendiste{" "}
          <span className="eco-text-altiplano">{formatBs(weeklySalesBs)}</span>{" "}
          esta semana{" "}
          <span className="block text-[14px] font-sans font-medium eco-text-muted">
            (100% tuyos — 0% comisión)
          </span>
        </p>

        <div className="rounded-xl eco-inset p-3.5 text-[14px] font-medium eco-text flex flex-wrap items-center gap-2 tabular-nums">
          <span className="inline-flex items-center gap-1.5 eco-text-altiplano">
            <Bike className="w-4 h-4" strokeWidth={2} />
            <span>{completedDelivery} con envío</span>
          </span>
          <span className="eco-text-muted" aria-hidden="true">
            •
          </span>
          <span className="inline-flex items-center gap-1.5 eco-text-terracota">
            <Store className="w-4 h-4" strokeWidth={2} />
            <span>{completedPickup} para recoger en tienda</span>
          </span>
        </div>
      </section>

      {/* Kit de Alta Digital (pago único opcional Bs 30–50) */}
      <section
        aria-label="Kit de Alta Digital"
        className="rounded-2xl eco-card p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-brand text-[16px] font-bold eco-text">
              Kit de Alta Digital (opcional, pago único Bs 30–50)
            </h3>
            <p className="text-[13px] eco-text-muted">
              Fotos iniciales, letrero QR en tu puesto y configuración asistida.
            </p>
          </div>
          {merchant.digitalKitPaid && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium tabular-nums">
              <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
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
            className="min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium tabular-nums"
          >
            <option value={30}>Bs 30</option>
            <option value={40}>Bs 40</option>
            <option value={50}>Bs 50</option>
          </select>

          <button
            type="button"
            disabled={busyKit}
            onClick={() => onUpdateDigitalKit(!merchant.digitalKitPaid, kitAmount)}
            className="min-h-[48px] px-4 rounded-xl eco-btn-ghost text-[13px] font-medium disabled:opacity-60"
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
      <section aria-label="Mis pedidos" className="rounded-2xl eco-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-brand text-xl font-extrabold eco-text inline-flex items-center gap-2 tabular-nums">
            <Package className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
            <span>Pedidos ({sortedOrders.length})</span>
          </h2>
          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="px-3.5 min-h-[48px] rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
            <span>{isLoading ? "Cargando..." : "Actualizar"}</span>
          </button>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="rounded-2xl eco-inset p-6 text-center space-y-1.5">
            <p className="text-[14px] font-medium eco-text">
              Aún no recibiste pedidos
            </p>
            <p className="text-[13px] eco-text-muted">
              Comparte el enlace de tu tienda por WhatsApp para recibir tus primeros pedidos.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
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
                  className="rounded-2xl eco-inset p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium ${
                          isPickup
                            ? "bg-terracota text-white"
                            : "bg-altiplano text-crema"
                        }`}
                      >
                        {isPickup ? (
                          <Store className="w-3.5 h-3.5" strokeWidth={2} />
                        ) : (
                          <Bike className="w-3.5 h-3.5" strokeWidth={2} />
                        )}
                        <span>{isPickup ? "Recoger en puesto" : "Envío sin emisiones"}</span>
                      </span>
                      {ord.isSolidarityMeal && (
                        <span className="px-2.5 py-1 rounded-full eco-alert-success text-[12px] font-bold">
                          Plato Solidario
                        </span>
                      )}
                    </div>

                    <span className="font-brand text-[13px] font-bold eco-text-muted tabular-nums">
                      {formatOrderCode(ord.orderCode)} · {statusCopy.shortLabel}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="font-brand text-lg font-bold eco-text leading-snug">
                        {ord.quantity > 1 ? `${ord.quantity}x ` : ""}
                        {ord.productName}
                      </h3>
                      <p className="text-[13px] eco-text-muted">
                        Vecino: <strong className="eco-text font-medium">{ord.buyerName}</strong>
                        {!isPickup && ` · Destino: ${getZoneName(ord.destinationZoneId)}`}
                      </p>
                      {ord.specialNotes && (
                        <p className="text-[13px] eco-card-terracota rounded-xl px-3 py-2 mt-1.5">
                          Nota: {ord.specialNotes}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-brand text-xl font-extrabold eco-text-altiplano tabular-nums block">
                        +{formatBs(ord.productSubtotalBs)}
                      </span>
                      <span className="text-[13px] eco-text-muted">100% tuyos</span>
                    </div>
                  </div>

                  {/* Caja clara de Pago Único QR */}
                  <div
                    className={`rounded-xl p-3.5 text-[14px] font-medium flex items-start gap-2.5 tabular-nums ${
                      isPickup ? "eco-card-terracota" : "eco-alert-success"
                    }`}
                  >
                    <QrCode className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} />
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
                    <div className="rounded-2xl eco-pin-box p-4 text-center space-y-1.5">
                      <span className="inline-flex items-center justify-center gap-1.5 text-[13px] font-medium text-crema/90">
                        <KeyRound className="w-4 h-4 text-terracota" strokeWidth={2} />
                        <span>PIN de retiro (dictar al Eco-Rider al entregar):</span>
                      </span>
                      <span className="block text-4xl font-extrabold tracking-[0.22em] eco-pin-digits">
                        {ord.pickupPin}
                      </span>
                    </div>
                  )}

                  {/* Validación directa de PIN en tienda para pickup */}
                  {!statusCopy.isDelivered && isPickup && (
                    <div className="rounded-2xl eco-card p-3.5 space-y-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
                        <Store className="w-4 h-4" strokeWidth={2} />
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
                          className="min-h-[48px] px-4 rounded-xl eco-btn-cta font-brand text-[14px] font-bold disabled:opacity-50"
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
