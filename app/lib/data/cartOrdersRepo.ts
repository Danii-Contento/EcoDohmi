import { areSameBolivianPhone } from "@/app/lib/phone";
import { DEFAULT_EL_ALTO_ZONE_ID } from "@/app/lib/zonesElAlto";
import { Order } from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import {
  DbOrderRow,
  generateFourDigitPin,
  generateOrderCode,
  mapOrderRow,
  maskOrderPinsForRole,
} from "./orderMappers";
import { listProducts } from "./productsRepo";
import { supabaseRest } from "./supabaseRest";

export async function createCartStoreOrder(input: {
  items: Array<{ productId: string; quantity: number }>;
  solidarityExtraBs?: number;
  specialNotes?: string;
  buyerId?: string | null;
  buyerName: string;
  buyerPhone: string;
}): Promise<{ ok: boolean; order?: Order; error?: string }> {
  if (!input.items || input.items.length === 0) {
    return { ok: false, error: "Tu carrito está vacío." };
  }
  const products = await listProducts({ includeClosed: true });
  const resolvedItems = input.items
    .map((entry) => {
      const prod = products.find((p) => p.id === entry.productId);
      const qty = Math.max(1, Math.min(20, Math.round(Number(entry.quantity || 1))));
      return prod ? { prod, qty } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (resolvedItems.length === 0) {
    return { ok: false, error: "Los productos del carrito ya no están disponibles." };
  }

  const firstSellerId = resolvedItems[0].prod.sellerId;
  if (resolvedItems.some((item) => item.prod.sellerId !== firstSellerId)) {
    return {
      ok: false,
      error: "Para hacer un solo pago QR directo, arma tu carrito de una sola Casera a la vez.",
    };
  }
  const lead = resolvedItems[0].prod;
  if (lead.sellerIsOpen === false) {
    return { ok: false, error: "Este puesto está cerrado en este momento." };
  }

  const productSubtotalBs = Math.round(
    resolvedItems.reduce((sum, item) => sum + item.prod.priceBs * item.qty, 0)
  );
  const solidarityExtraBs = Math.max(
    0,
    Math.min(200, Math.round(Number(input.solidarityExtraBs || 0)))
  );
  const totalUnits = resolvedItems.reduce((sum, item) => sum + item.qty, 0);
  const summaryName = resolvedItems
    .map((item) => `${item.qty}x ${item.prod.name}`)
    .join(" + ");
  const originZoneId = lead.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const pickupAddr = lead.sellerAddress || "";
  const pickupPin = generateFourDigitPin();
  const now = new Date().toISOString();
  const id = `ord-cart-${Date.now()}`;
  const orderCode = generateOrderCode();

  const dbPayload = {
    id,
    order_code: orderCode,
    order_type: "store_order" as const,
    product_id: lead.id,
    product_name: summaryName.slice(0, 180),
    quantity: totalUnits,
    special_notes: (input.specialNotes || "").trim(),
    seller_id: lead.sellerId,
    seller_name: lead.sellerName,
    seller_phone: lead.sellerPhone ?? null,
    buyer_id: input.buyerId ?? null,
    buyer_name: input.buyerName.trim(),
    buyer_phone: input.buyerPhone,
    fulfillment_type: "pickup" as const,
    origin_zone_id: originZoneId,
    destination_zone_id: originZoneId,
    pickup_address: pickupAddr,
    delivery_address: pickupAddr,
    reference_cap_bs: 0,
    product_subtotal_bs: productSubtotalBs,
    delivery_fee_bs: 0,
    payment_method: "casera_qr_direct" as const,
    pickup_pin: pickupPin,
    delivery_pin: pickupPin,
    vehicle_type: "pickup",
    status: "pending_pickup" as const,
    is_solidarity_meal: false,
    solidarity_extra_bs: solidarityExtraBs,
    whatsapp_dispatched_at: now,
  };

  const inserted = await supabaseRest<DbOrderRow[]>("orders", {
    method: "POST",
    prefer: "return=representation",
    body: dbPayload,
  });
  if (inserted && inserted[0]) {
    return { ok: true, order: maskOrderPinsForRole(mapOrderRow(inserted[0]), "buyer") };
  }

  const order: Order = {
    id,
    orderCode,
    orderType: "store_order",
    productId: lead.id,
    productName: dbPayload.product_name,
    quantity: totalUnits,
    specialNotes: dbPayload.special_notes,
    sellerId: lead.sellerId,
    sellerName: lead.sellerName,
    sellerPhone: lead.sellerPhone ?? null,
    buyerId: input.buyerId ?? null,
    buyerName: dbPayload.buyer_name,
    buyerPhone: input.buyerPhone,
    fulfillmentType: "pickup",
    originZoneId,
    destinationZoneId: originZoneId,
    pickupAddress: pickupAddr,
    deliveryAddress: pickupAddr,
    referenceCapBs: 0,
    productSubtotalBs,
    deliveryFeeBs: 0,
    paymentMethod: "casera_qr_direct",
    pickupPin,
    deliveryPin: pickupPin,
    vehicleType: "pickup",
    status: "pending_pickup",
    isSolidarityMeal: false,
    solidarityExtraBs,
    whatsappDispatchedAt: now,
    createdAt: now,
  };
  getMemoryStore().orders.unshift(order);
  return { ok: true, order: maskOrderPinsForRole(order, "buyer") };
}

export async function linkOrderToBuyer(
  orderId: string,
  buyerId: string,
  buyerPhone: string
): Promise<boolean> {
  const existingDb = await supabaseRest<DbOrderRow[]>("orders", {
    query: `select=id,buyer_id,buyer_phone&id=eq.${encodeURIComponent(orderId)}&limit=1`,
  });
  if (existingDb && existingDb[0]) {
    const row = existingDb[0];
    if (row.buyer_id && row.buyer_id !== buyerId) return false;
    if (row.buyer_phone && !areSameBolivianPhone(row.buyer_phone, buyerPhone)) return false;
    await supabaseRest("orders", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(orderId)}`,
      prefer: "return=minimal",
      body: { buyer_id: buyerId, updated_at: new Date().toISOString() },
    });
    return true;
  }

  const mem = getMemoryStore().orders.find((o) => o.id === orderId);
  if (!mem) return false;
  if (mem.buyerId && mem.buyerId !== buyerId) return false;
  if (mem.buyerPhone && !areSameBolivianPhone(mem.buyerPhone, buyerPhone)) return false;
  mem.buyerId = buyerId;
  return true;
}
