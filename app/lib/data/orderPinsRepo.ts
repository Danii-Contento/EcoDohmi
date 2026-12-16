import { getMemoryStore } from "./memorySeed";
import {
  DbOrderRow,
  getRawOrderById,
  incrementBuyerLoyaltyPoints,
} from "./orderMappers";
import { supabaseRest } from "./supabaseRest";
import { findUserById } from "./userMappers";

export async function acceptOrderByRider(
  riderId: string,
  orderId: string
): Promise<{ ok: boolean; error?: string }> {
  const rider = await findUserById(riderId);
  if (!rider || rider.role !== "rider") {
    return { ok: false, error: "Debes iniciar sesión como Eco-Rider." };
  }
  const order = await getRawOrderById(orderId);
  if (!order) return { ok: false, error: "Pedido no encontrado." };
  if (order.fulfillmentType === "pickup") {
    return { ok: false, error: "Este pedido es para recoger en tienda y no requiere envío." };
  }
  if (order.riderId && order.riderId !== riderId) {
    return { ok: false, error: "Este pedido ya fue tomado por otro Eco-Rider." };
  }

  const now = new Date().toISOString();
  const updated = await supabaseRest<DbOrderRow[]>("orders", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(orderId)}`,
    prefer: "return=representation",
    body: {
      rider_id: rider.id,
      rider_name: rider.name,
      rider_phone: rider.phone ?? null,
      vehicle_type: rider.vehicleType ?? "moto_electrica",
      updated_at: now,
    },
  });
  if (!updated) {
    const mem = getMemoryStore().orders.find((o) => o.id === orderId);
    if (mem) {
      mem.riderId = rider.id;
      mem.riderName = rider.name;
      mem.riderPhone = rider.phone ?? null;
      mem.vehicleType = rider.vehicleType ?? "moto_electrica";
      mem.updatedAt = now;
    }
  }
  return { ok: true };
}

export async function validatePickupPinByRider(
  riderId: string,
  orderId: string,
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  const order = await getRawOrderById(orderId);
  if (!order) return { ok: false, error: "Pedido no encontrado." };
  if (order.riderId !== riderId) {
    return { ok: false, error: "Primero debes aceptar este envío." };
  }
  const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
  if (cleanPin !== order.pickupPin) {
    return {
      ok: false,
      error: "El PIN de retiro de 4 dígitos no coincide. Pídeselo a la Casera.",
    };
  }

  const now = new Date().toISOString();
  const updated = await supabaseRest<DbOrderRow[]>("orders", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(orderId)}`,
    prefer: "return=representation",
    body: { status: "in_transit", pickup_pin_verified_at: now, updated_at: now },
  });
  if (!updated) {
    const mem = getMemoryStore().orders.find((o) => o.id === orderId);
    if (mem) {
      mem.status = "in_transit";
      mem.pickupPinVerifiedAt = now;
      mem.updatedAt = now;
    }
  }
  return { ok: true };
}

export async function validateDeliveryPinByRider(
  riderId: string,
  orderId: string,
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  const order = await getRawOrderById(orderId);
  if (!order) return { ok: false, error: "Pedido no encontrado." };
  if (order.riderId !== riderId) {
    return { ok: false, error: "Este pedido no está asignado a tu perfil." };
  }
  if (order.status !== "in_transit") {
    return { ok: false, error: "Primero debes confirmar el PIN de retiro en tienda." };
  }
  const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
  if (cleanPin !== order.deliveryPin) {
    return {
      ok: false,
      error: "El PIN de entrega de 4 dígitos no coincide. Pídeselo al vecino.",
    };
  }

  const now = new Date().toISOString();
  const updated = await supabaseRest<DbOrderRow[]>("orders", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(orderId)}`,
    prefer: "return=representation",
    body: { status: "delivered", delivery_pin_verified_at: now, updated_at: now },
  });
  if (!updated) {
    const mem = getMemoryStore().orders.find((o) => o.id === orderId);
    if (mem) {
      mem.status = "delivered";
      mem.deliveryPinVerifiedAt = now;
      mem.updatedAt = now;
    }
  }

  await incrementBuyerLoyaltyPoints(order.buyerId, order.id);
  return { ok: true };
}

export async function confirmPickupByMerchant(
  merchantId: string,
  orderId: string,
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  const order = await getRawOrderById(orderId);
  if (!order || order.sellerId !== merchantId) {
    return { ok: false, error: "Pedido no encontrado en tu tienda." };
  }
  const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
  if (cleanPin !== order.pickupPin && cleanPin !== order.deliveryPin) {
    return { ok: false, error: "El PIN de retiro de 4 dígitos no coincide." };
  }

  const now = new Date().toISOString();
  const updated = await supabaseRest<DbOrderRow[]>("orders", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(orderId)}`,
    prefer: "return=representation",
    body: {
      status: "delivered",
      pickup_pin_verified_at: now,
      delivery_pin_verified_at: now,
      updated_at: now,
    },
  });
  if (!updated) {
    const mem = getMemoryStore().orders.find((o) => o.id === orderId);
    if (mem) {
      mem.status = "delivered";
      mem.pickupPinVerifiedAt = now;
      mem.deliveryPinVerifiedAt = now;
      mem.updatedAt = now;
    }
  }

  await incrementBuyerLoyaltyPoints(order.buyerId, order.id);
  return { ok: true };
}
