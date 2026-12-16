import { EcoDohmiSession } from "@/app/lib/session";
import {
  calculateElAltoDeliveryFee,
  calculateMandadoLibreFee,
  DEFAULT_EL_ALTO_ZONE_ID,
} from "@/app/lib/zonesElAlto";
import {
  DirectPaymentMethod,
  FulfillmentType,
  MandadoLibreInput,
  Order,
} from "@/app/types/ecodohmi";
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

export {
  acceptOrderByRider,
  confirmPickupByMerchant,
  validateDeliveryPinByRider,
  validatePickupPinByRider,
} from "./orderPinsRepo";

export async function createStoreOrder(input: {
  productId: string;
  quantity: number;
  fulfillmentType: FulfillmentType;
  destinationZoneId: string;
  deliveryAddress: string;
  paymentMethod: DirectPaymentMethod;
  specialNotes?: string;
  buyerId?: string | null;
  buyerName: string;
  buyerPhone: string;
}): Promise<{ ok: boolean; order?: Order; error?: string }> {
  const products = await listProducts({ includeClosed: true });
  const product = products.find((p) => p.id === input.productId);
  if (!product) return { ok: false, error: "El producto seleccionado no existe." };
  if (product.sellerIsOpen === false) {
    return { ok: false, error: "Este puesto está cerrado en este momento." };
  }

  const qty = Math.max(1, Math.min(30, Math.round(Number(input.quantity || 1))));
  const originZoneId = product.sellerZoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const destZoneId =
    input.fulfillmentType === "pickup"
      ? originZoneId
      : input.destinationZoneId || originZoneId;
  const deliveryFeeBs = calculateElAltoDeliveryFee(
    originZoneId,
    destZoneId,
    input.fulfillmentType
  ).feeBs;
  const productSubtotalBs = Math.round(product.priceBs * qty);
  const pickupPin = generateFourDigitPin();
  const deliveryPin =
    input.fulfillmentType === "pickup" ? pickupPin : generateFourDigitPin();
  const now = new Date().toISOString();
  const id = `ord-${Date.now()}`;
  const orderCode = generateOrderCode();
  const pickupAddr = product.sellerAddress || "";
  const deliveryAddr =
    input.fulfillmentType === "pickup"
      ? pickupAddr
      : input.deliveryAddress.trim();

  const dbPayload = {
    id,
    order_code: orderCode,
    order_type: "store_order" as const,
    product_id: product.id,
    product_name: product.name,
    quantity: qty,
    special_notes: (input.specialNotes || "").trim(),
    seller_id: product.sellerId,
    seller_name: product.sellerName,
    seller_phone: product.sellerPhone ?? null,
    buyer_id: input.buyerId ?? null,
    buyer_name: input.buyerName.trim(),
    buyer_phone: input.buyerPhone,
    fulfillment_type: input.fulfillmentType,
    origin_zone_id: originZoneId,
    destination_zone_id: destZoneId,
    pickup_address: pickupAddr,
    delivery_address: deliveryAddr,
    reference_cap_bs: 0,
    product_subtotal_bs: productSubtotalBs,
    delivery_fee_bs: deliveryFeeBs,
    payment_method: input.paymentMethod,
    pickup_pin: pickupPin,
    delivery_pin: deliveryPin,
    vehicle_type: input.fulfillmentType === "pickup" ? "pickup" : "moto_electrica",
    status: "pending_pickup" as const,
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
    productId: product.id,
    productName: product.name,
    quantity: qty,
    specialNotes: dbPayload.special_notes,
    sellerId: product.sellerId,
    sellerName: product.sellerName,
    sellerPhone: product.sellerPhone ?? null,
    buyerId: input.buyerId ?? null,
    buyerName: dbPayload.buyer_name,
    buyerPhone: input.buyerPhone,
    fulfillmentType: input.fulfillmentType,
    originZoneId,
    destinationZoneId: destZoneId,
    pickupAddress: pickupAddr,
    deliveryAddress: deliveryAddr,
    referenceCapBs: 0,
    productSubtotalBs,
    deliveryFeeBs,
    paymentMethod: input.paymentMethod,
    pickupPin,
    deliveryPin,
    vehicleType: dbPayload.vehicle_type,
    status: "pending_pickup",
    whatsappDispatchedAt: now,
    createdAt: now,
  };
  getMemoryStore().orders.unshift(order);
  return { ok: true, order: maskOrderPinsForRole(order, "buyer") };
}

export async function createMandadoLibreOrder(
  input: MandadoLibreInput & { buyerId?: string | null }
): Promise<{ ok: boolean; order?: Order; error?: string }> {
  if (!input.whatToCarry.trim()) {
    return { ok: false, error: "Indica qué necesitas llevar o recoger." };
  }
  const quote = calculateMandadoLibreFee(input.originZoneId, input.destinationZoneId);
  const pickupPin = generateFourDigitPin();
  const deliveryPin = generateFourDigitPin();
  const now = new Date().toISOString();
  const id = `mnd-${Date.now()}`;
  const orderCode = generateOrderCode();
  const refCap = Math.max(0, Math.round(Number(input.referenceCapBs || 0)));

  const dbPayload = {
    id,
    order_code: orderCode,
    order_type: "mandado_libre" as const,
    product_id: null,
    product_name: input.whatToCarry.trim(),
    quantity: 1,
    special_notes: refCap > 0 ? `Tope referencial: Bs ${refCap}` : "",
    seller_id: null,
    seller_name: "Mandado Libre El Alto",
    seller_phone: null,
    buyer_id: input.buyerId ?? null,
    buyer_name: input.buyerName.trim(),
    buyer_phone: input.buyerPhone,
    fulfillment_type: "delivery" as const,
    origin_zone_id: input.originZoneId,
    destination_zone_id: input.destinationZoneId,
    pickup_address: input.pickupAddress.trim(),
    delivery_address: input.deliveryAddress.trim(),
    reference_cap_bs: refCap,
    product_subtotal_bs: 0,
    delivery_fee_bs: quote.feeBs,
    payment_method: "casera_qr_direct" as const,
    pickup_pin: pickupPin,
    delivery_pin: deliveryPin,
    vehicle_type: "moto_electrica",
    status: "pending_pickup" as const,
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
    orderType: "mandado_libre",
    productId: null,
    productName: dbPayload.product_name,
    quantity: 1,
    specialNotes: dbPayload.special_notes,
    sellerId: null,
    sellerName: "Mandado Libre El Alto",
    buyerId: input.buyerId ?? null,
    buyerName: dbPayload.buyer_name,
    buyerPhone: input.buyerPhone,
    fulfillmentType: "delivery",
    originZoneId: input.originZoneId,
    destinationZoneId: input.destinationZoneId,
    pickupAddress: dbPayload.pickup_address,
    deliveryAddress: dbPayload.delivery_address,
    referenceCapBs: refCap,
    productSubtotalBs: 0,
    deliveryFeeBs: quote.feeBs,
    paymentMethod: "casera_qr_direct",
    pickupPin,
    deliveryPin,
    vehicleType: "moto_electrica",
    status: "pending_pickup",
    whatsappDispatchedAt: now,
    createdAt: now,
  };
  getMemoryStore().orders.unshift(order);
  return { ok: true, order: maskOrderPinsForRole(order, "buyer") };
}

export async function listOrdersForSession(
  session: EcoDohmiSession
): Promise<Order[]> {
  if (session.merchantId) {
    const dbRows = await supabaseRest<DbOrderRow[]>("orders", {
      query: `select=*&seller_id=eq.${encodeURIComponent(session.merchantId)}&order=created_at.desc`,
    });
    const list = dbRows
      ? dbRows.map(mapOrderRow)
      : getMemoryStore().orders.filter((o) => o.sellerId === session.merchantId);
    return list.map((o) => maskOrderPinsForRole(o, "merchant"));
  }

  if (session.riderId) {
    // Excluye estrictamente los pedidos `pickup` (Recoger en tienda)
    const dbRows = await supabaseRest<DbOrderRow[]>("orders", {
      query: "select=*&fulfillment_type=eq.delivery&order=created_at.desc",
    });
    const list = (
      dbRows
        ? dbRows.map(mapOrderRow)
        : getMemoryStore().orders.filter((o) => o.fulfillmentType === "delivery")
    ).filter(
      (o) =>
        o.fulfillmentType === "delivery" &&
        (!o.riderId || o.riderId === session.riderId)
    );
    return list.map((o) => maskOrderPinsForRole(o, "rider"));
  }

  if (session.buyerId) {
    const dbRows = await supabaseRest<DbOrderRow[]>("orders", {
      query: `select=*&buyer_id=eq.${encodeURIComponent(session.buyerId)}&order=created_at.desc`,
    });
    const list = dbRows
      ? dbRows.map(mapOrderRow)
      : getMemoryStore().orders.filter((o) => o.buyerId === session.buyerId);
    return list.map((o) => maskOrderPinsForRole(o, "buyer"));
  }

  return [];
}
