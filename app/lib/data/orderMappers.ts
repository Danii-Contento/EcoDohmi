import crypto from "node:crypto";
import {
  DirectPaymentMethod,
  FulfillmentType,
  Order,
  OrderStatus,
  OrderType,
} from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";

export interface DbOrderRow {
  id: string;
  order_code: string;
  order_type: OrderType;
  product_id?: string | null;
  product_name: string;
  quantity: number;
  special_notes?: string | null;
  seller_id?: string | null;
  seller_name: string;
  seller_phone?: string | null;
  buyer_id?: string | null;
  buyer_name: string;
  buyer_phone?: string | null;
  fulfillment_type?: FulfillmentType | null;
  fulfillment_mode?: FulfillmentType | null;
  origin_zone_id?: string | null;
  destination_zone_id?: string | null;
  pickup_address?: string | null;
  delivery_address?: string | null;
  reference_cap_bs?: number | null;
  product_subtotal_bs: number;
  delivery_fee_bs: number;
  payment_method: DirectPaymentMethod;
  pickup_pin: string;
  delivery_pin: string;
  pickup_pin_verified_at?: string | null;
  delivery_pin_verified_at?: string | null;
  rider_id?: string | null;
  rider_name?: string | null;
  rider_phone?: string | null;
  vehicle_type?: string | null;
  status: OrderStatus;
  is_solidarity_meal?: boolean | null;
  solidarity_extra_bs?: number | null;
  whatsapp_dispatched_at?: string | null;
  created_at: string;
  updated_at?: string | null;
}

export function generateFourDigitPin(): string {
  return String(crypto.randomInt(1000, 10000));
}

export function generateOrderCode(): string {
  return `DOH-${crypto.randomInt(1000, 10000)}`;
}

export function mapOrderRow(row: DbOrderRow): Order {
  const resolvedType: FulfillmentType =
    row.fulfillment_type === "pickup" || row.fulfillment_mode === "pickup"
      ? "pickup"
      : "delivery";

  return {
    id: row.id,
    orderCode: row.order_code,
    orderType: row.order_type,
    productId: row.product_id ?? null,
    productName: row.product_name,
    quantity: Number(row.quantity ?? 1),
    specialNotes: row.special_notes ?? "",
    sellerId: row.seller_id ?? null,
    sellerName: row.seller_name,
    sellerPhone: row.seller_phone ?? null,
    buyerId: row.buyer_id ?? null,
    buyerName: row.buyer_name,
    buyerPhone: row.buyer_phone ?? null,
    fulfillmentType: resolvedType,
    originZoneId: row.origin_zone_id ?? null,
    destinationZoneId: row.destination_zone_id ?? null,
    pickupAddress: row.pickup_address ?? "",
    deliveryAddress: row.delivery_address ?? "",
    referenceCapBs: Number(row.reference_cap_bs ?? 0),
    productSubtotalBs: Number(row.product_subtotal_bs ?? 0),
    deliveryFeeBs: resolvedType === "pickup" ? 0 : Number(row.delivery_fee_bs ?? 0),
    paymentMethod: row.payment_method,
    pickupPin: row.pickup_pin,
    deliveryPin: row.delivery_pin,
    pickupPinVerifiedAt: row.pickup_pin_verified_at ?? null,
    deliveryPinVerifiedAt: row.delivery_pin_verified_at ?? null,
    riderId: row.rider_id ?? null,
    riderName: row.rider_name ?? null,
    riderPhone: row.rider_phone ?? null,
    vehicleType: row.vehicle_type ?? "moto_electrica",
    status: row.status,
    isSolidarityMeal: Boolean(row.is_solidarity_meal),
    solidarityExtraBs: Number(row.solidarity_extra_bs ?? 0),
    whatsappDispatchedAt: row.whatsapp_dispatched_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? undefined,
  };
}

/**
 * Enmascara los PINs según modalidad y rol:
 * - `delivery`: Doble PIN estricto (Casera ve pickupPin, Vecino ve deliveryPin, Eco-Rider ninguno).
 * - `pickup`: basta validar pickupPin en tienda (visible para Vecino y Casera).
 */
export function maskOrderPinsForRole(
  order: Order,
  role: "buyer" | "merchant" | "rider"
): Order {
  if (order.fulfillmentType === "pickup") {
    if (role === "rider") return { ...order, pickupPin: undefined, deliveryPin: undefined };
    return { ...order, deliveryPin: undefined };
  }
  if (role === "buyer") return { ...order, pickupPin: undefined };
  if (role === "merchant") return { ...order, deliveryPin: undefined };
  return { ...order, pickupPin: undefined, deliveryPin: undefined };
}

export async function getRawOrderById(orderId: string): Promise<Order | null> {
  const rows = await supabaseRest<DbOrderRow[]>("orders", {
    query: `select=*&id=eq.${encodeURIComponent(orderId)}&limit=1`,
  });
  if (rows && rows.length > 0) return mapOrderRow(rows[0]);
  return getMemoryStore().orders.find((o) => o.id === orderId) ?? null;
}

export async function incrementBuyerLoyaltyPoints(
  buyerId?: string | null,
  orderId?: string
): Promise<void> {
  if (!buyerId) return;
  const now = new Date().toISOString();

  const existing = await supabaseRest<Array<{ completed_deliveries_points: number }>>(
    "loyalty_stamps",
    {
      query: `select=completed_deliveries_points&user_id=eq.${encodeURIComponent(buyerId)}&limit=1`,
    }
  );

  if (existing) {
    const nextPts = Number(existing[0]?.completed_deliveries_points ?? 0) + 1;
    await supabaseRest("loyalty_stamps", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=minimal",
      body: {
        user_id: buyerId,
        completed_deliveries_points: nextPts,
        last_order_id: orderId ?? null,
        updated_at: now,
      },
    });
    return;
  }

  const store = getMemoryStore();
  const stamp = store.loyaltyStamps.find((s) => s.userId === buyerId);
  if (stamp) {
    stamp.completedDeliveriesPoints += 1;
    stamp.lastOrderId = orderId ?? stamp.lastOrderId;
    stamp.updatedAt = now;
  } else {
    store.loyaltyStamps.push({
      userId: buyerId,
      completedDeliveriesPoints: 1,
      lastOrderId: orderId ?? null,
      updatedAt: now,
    });
  }
}
