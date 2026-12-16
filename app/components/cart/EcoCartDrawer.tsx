"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { OrderQrSummaryBox } from "@/app/components/OrderQrSummaryBox";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { SolidarityExtraSelector } from "@/app/components/solidarity/SolidarityExtraSelector";
import { markFirstOrderCompleted } from "@/app/lib/cartStorage";
import {
  formatBs,
  formatOrderCode,
  sanitizeUserError,
} from "@/app/lib/friendlyCopy";
import {
  buildWhatsAppCheckoutUrl,
  normalizeBolivianPhone,
  sanitizeLocalPhoneInput,
} from "@/app/lib/phone";
import { CartItem, Order, User } from "@/app/types/ecodohmi";

interface EcoCartDrawerProps {
  items: CartItem[];
  buyer: User | null;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onOrderCreated: (order: Order) => void;
}

export function EcoCartDrawer({
  items,
  buyer,
  onUpdateQty,
  onClearCart,
  onOrderCreated,
}: EcoCartDrawerProps) {
  const [open, setOpen] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [wantDonateExtra, setWantDonateExtra] = useState(false);
  const [solidarityExtraBs, setSolidarityExtraBs] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setBuyerName(buyer?.name || "");
    setPhoneDigits(sanitizeLocalPhoneInput(buyer?.phone || ""));
    setError(null);
  }, [open, buyer]);

  if (items.length === 0) return null;

  const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotalBs = Math.round(
    items.reduce((sum, it) => sum + it.priceBs * it.quantity, 0)
  );
  const lead = items[0];
  const appliedExtraBs = wantDonateExtra ? solidarityExtraBs : 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!buyerName.trim()) {
      setError("Escribe tu nombre para la Casera.");
      return;
    }
    if (!normalizedPhone) {
      setError("Ingresa tu WhatsApp de 8 dígitos.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_cart_order",
          items: items.map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
          })),
          solidarityExtraBs: appliedExtraBs,
          specialNotes: specialNotes.trim(),
          buyerName: buyerName.trim(),
          buyerPhone: normalizedPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(sanitizeUserError(data.error));
        return;
      }

      const created = data.order as Order;
      markFirstOrderCompleted();
      const waUrl = buildWhatsAppCheckoutUrl({
        orderCode: formatOrderCode(created.orderCode),
        orderType: "store_order",
        productName: created.productName,
        quantity: created.quantity,
        productSubtotalBs: created.productSubtotalBs,
        deliveryFeeBs: 0,
        solidarityExtraBs: created.solidarityExtraBs,
        fulfillmentType: "pickup",
        sellerName: created.sellerName,
        originZoneId: created.originZoneId,
        pickupAddress: created.pickupAddress,
        buyerName: created.buyerName,
        buyerPhone: created.buyerPhone,
        specialNotes: created.specialNotes,
        securityPin: created.pickupPin,
      });

      onClearCart();
      setOpen(false);
      onOrderCreated(created);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="sticky bottom-3 z-20 max-w-3xl w-full mx-auto px-3 sm:px-4">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full min-h-[54px] px-4 rounded-2xl bg-altiplano text-crema shadow-card-soft flex items-center justify-between gap-3 active:scale-[0.99] transition"
        >
          <span className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-terracota text-white flex items-center justify-center shrink-0">
              <ShoppingCart className="w-4 h-4" strokeWidth={2} />
            </span>
            <span className="text-left">
              <strong className="font-brand text-[15px] font-bold block leading-tight">
                Tu carrito ({totalUnits}) · {lead.sellerName}
              </strong>
              <span className="text-[12px] text-crema/80 block">
                Recoger en puesto · Bs 0
              </span>
            </span>
          </span>

          <span className="font-brand text-[16px] font-extrabold text-white tabular-nums shrink-0">
            {formatBs(subtotalBs)} →
          </span>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Carrito del puesto"
          className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleCheckout}
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card flex flex-col max-h-[92vh] overflow-hidden"
          >
            <div className="p-5 pb-3 border-b border-arena flex items-start justify-between gap-3">
              <div>
                <span className="text-[13px] font-medium eco-text-altiplano block">
                  {lead.sellerName} · Recoger en puesto (Bs 0)
                </span>
                <h2 className="font-brand text-xl font-extrabold eco-text">
                  Confirmar carrito
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="rounded-xl eco-inset p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <strong className="font-brand text-[14px] font-bold eco-text block truncate">
                        {item.name}
                      </strong>
                      <span className="text-[13px] eco-text-muted tabular-nums">
                        {formatBs(item.priceBs * item.quantity)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, -1)}
                        aria-label={`Quitar ${item.name}`}
                        className="w-9 h-9 rounded-lg eco-btn-ghost flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" strokeWidth={2} />
                      </button>
                      <span className="w-6 text-center font-brand font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, 1)}
                        aria-label={`Sumar ${item.name}`}
                        className="w-9 h-9 rounded-lg eco-btn-ghost flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onClearCart();
                    setOpen(false);
                  }}
                  className="text-[13px] eco-text-muted hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Vaciar carrito</span>
                </button>
              </div>

              {lead.sellerPersonalQrUrl && (
                <div className="rounded-2xl eco-inset p-3 text-center space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
                    <QrCode className="w-4 h-4" strokeWidth={2} />
                    <span>QR personal de {lead.sellerName}</span>
                  </span>
                  <img
                    src={lead.sellerPersonalQrUrl}
                    alt="QR personal de la Casera"
                    className="w-32 h-32 object-contain mx-auto rounded-xl bg-white p-1 border border-arena"
                  />
                </div>
              )}

              <SolidarityExtraSelector
                sellerName={lead.sellerName}
                enabled={wantDonateExtra}
                amountBs={solidarityExtraBs}
                onToggle={setWantDonateExtra}
                onSelectAmount={setSolidarityExtraBs}
              />

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Tu nombre *"
                  className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
                />
                <BolivianPhoneField
                  id="cart-buyer-phone"
                  label="Tu WhatsApp (8 dígitos)"
                  value={phoneDigits}
                  onChange={setPhoneDigits}
                />
                <input
                  type="text"
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Nota opcional (ej. paso en 15 min)"
                  className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
                />
              </div>

              <OrderQrSummaryBox
                isPickup={true}
                productSubtotalBs={subtotalBs}
                deliveryFeeBs={0}
                solidarityExtraBs={appliedExtraBs}
              />
            </div>

            <div className="p-4 border-t border-arena bg-white dark:bg-[#1A2C21]">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] px-4 rounded-xl eco-btn-cta font-brand text-[16px] font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={2} />
                <span>{submitting ? "Confirmando..." : "Pedir carrito por WhatsApp"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
