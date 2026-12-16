import { NextRequest, NextResponse } from "next/server";
import {
  acceptOrderByRider,
  confirmPickupByMerchant,
  createCartStoreOrder,
  createMandadoLibreOrder,
  createStoreOrder,
  linkOrderToBuyer,
  listOrdersForSession,
  validateDeliveryPinByRider,
  validatePickupPinByRider,
} from "@/app/lib/data/ordersRepo";
import { getSessionUsers } from "@/app/lib/data/usersRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { normalizeBolivianPhone } from "@/app/lib/phone";
import { applyNoStoreHeaders, readSession } from "@/app/lib/session";
import { DEFAULT_EL_ALTO_ZONE_ID } from "@/app/lib/zonesElAlto";
import { DirectPaymentMethod, FulfillmentType } from "@/app/types/ecodohmi";

export async function GET(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.buyerId && !session.merchantId && !session.riderId) {
      return applyNoStoreHeaders(
        NextResponse.json({ orders: [], authorized: false }, { status: 401 })
      );
    }
    const [orders, users] = await Promise.all([
      listOrdersForSession(session),
      getSessionUsers(session),
    ]);
    return applyNoStoreHeaders(
      NextResponse.json({
        authorized: true,
        orders,
        buyer: users.buyer,
        merchant: users.merchant,
        rider: users.rider,
      })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err), orders: [] }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    const body = await request.json();
    const { action } = body;

    if (action === "create_store_order") {
      const normalizedPhone = normalizeBolivianPhone(String(body.buyerPhone || ""));
      if (!normalizedPhone) {
        return applyNoStoreHeaders(
          NextResponse.json(
            { error: "Ingresa tu celular de WhatsApp de 8 dígitos." },
            { status: 400 }
          )
        );
      }
      const buyerName = String(body.buyerName || "").trim();
      if (!buyerName) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Escribe tu nombre para el pedido." }, { status: 400 })
        );
      }

      const rawFulfillment = body.fulfillmentType ?? body.fulfillmentMode;
      const fulfillmentType: FulfillmentType =
        rawFulfillment === "pickup" ? "pickup" : "delivery";
      const paymentMethod: DirectPaymentMethod =
        body.paymentMethod === "cash_direct" ? "cash_direct" : "casera_qr_direct";

      const result = await createStoreOrder({
        productId: String(body.productId || ""),
        quantity: Number(body.quantity || 1),
        fulfillmentType,
        destinationZoneId: String(body.destinationZoneId || DEFAULT_EL_ALTO_ZONE_ID),
        deliveryAddress: String(body.deliveryAddress || ""),
        paymentMethod,
        specialNotes: String(body.specialNotes || ""),
        isSolidarityMeal: Boolean(body.isSolidarityMeal),
        solidarityExtraBs: Number(body.solidarityExtraBs || 0),
        buyerId: session.buyerId ?? null,
        buyerName,
        buyerPhone: normalizedPhone,
      });

      if (!result.ok || !result.order) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({ order: result.order }, { status: 201 })
      );
    }

    if (action === "create_cart_order") {
      const normalizedPhone = normalizeBolivianPhone(String(body.buyerPhone || ""));
      if (!normalizedPhone) {
        return applyNoStoreHeaders(
          NextResponse.json(
            { error: "Ingresa tu celular de WhatsApp de 8 dígitos." },
            { status: 400 }
          )
        );
      }
      const buyerName = String(body.buyerName || "").trim();
      if (!buyerName) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Escribe tu nombre para el pedido." }, { status: 400 })
        );
      }
      const rawItems = Array.isArray(body.items) ? body.items : [];
      const items = rawItems.map((it: { productId?: unknown; quantity?: unknown }) => ({
        productId: String(it?.productId || ""),
        quantity: Number(it?.quantity || 1),
      }));

      const result = await createCartStoreOrder({
        items,
        solidarityExtraBs: Number(body.solidarityExtraBs || 0),
        specialNotes: String(body.specialNotes || ""),
        buyerId: session.buyerId ?? null,
        buyerName,
        buyerPhone: normalizedPhone,
      });
      if (!result.ok || !result.order) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({ order: result.order }, { status: 201 })
      );
    }

    if (action === "link_guest_order") {
      if (!session.buyerId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión primero." }, { status: 401 })
        );
      }
      const users = await getSessionUsers(session);
      const linked = await linkOrderToBuyer(
        String(body.orderId || ""),
        session.buyerId,
        users.buyer?.phone || ""
      );
      return applyNoStoreHeaders(NextResponse.json({ linked }));
    }

    if (action === "create_mandado_libre") {
      const normalizedPhone = normalizeBolivianPhone(String(body.buyerPhone || ""));
      if (!normalizedPhone) {
        return applyNoStoreHeaders(
          NextResponse.json(
            { error: "Ingresa tu celular de WhatsApp de 8 dígitos." },
            { status: 400 }
          )
        );
      }
      const buyerName = String(body.buyerName || "").trim();
      if (!buyerName) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Escribe tu nombre." }, { status: 400 })
        );
      }

      const result = await createMandadoLibreOrder({
        originZoneId: String(body.originZoneId || DEFAULT_EL_ALTO_ZONE_ID),
        destinationZoneId: String(body.destinationZoneId || DEFAULT_EL_ALTO_ZONE_ID),
        whatToCarry: String(body.whatToCarry || ""),
        pickupAddress: String(body.pickupAddress || ""),
        deliveryAddress: String(body.deliveryAddress || ""),
        referenceCapBs: Number(body.referenceCapBs || 0),
        buyerId: session.buyerId ?? null,
        buyerName,
        buyerPhone: normalizedPhone,
      });
      if (!result.ok || !result.order) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({ order: result.order }, { status: 201 })
      );
    }

    if (action === "merchant_confirm_pickup") {
      if (!session.merchantId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
        );
      }
      const res = await confirmPickupByMerchant(
        session.merchantId,
        String(body.orderId || ""),
        String(body.pin || "")
      );
      if (!res.ok) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(res.error) }, { status: 400 })
        );
      }
      const orders = await listOrdersForSession(session);
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "Entrega en tienda confirmada con PIN. +1 Punto Dohmi para el vecino.",
          orders,
        })
      );
    }

    if (action === "accept_delivery") {
      if (!session.riderId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como Eco-Rider." }, { status: 401 })
        );
      }
      const res = await acceptOrderByRider(session.riderId, String(body.orderId || ""));
      if (!res.ok) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(res.error) }, { status: 400 })
        );
      }
      const orders = await listOrdersForSession(session);
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "Envío asignado. Cobra el envío a la Casera y pide el PIN de retiro.",
          orders,
        })
      );
    }

    if (action === "validate_pickup") {
      if (!session.riderId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como Eco-Rider." }, { status: 401 })
        );
      }
      const res = await validatePickupPinByRider(
        session.riderId,
        String(body.orderId || ""),
        String(body.pin || "")
      );
      if (!res.ok) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(res.error) }, { status: 400 })
        );
      }
      const orders = await listOrdersForSession(session);
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "PIN de retiro verificado. Estás en camino hacia el vecino.",
          orders,
        })
      );
    }

    if (action === "validate_delivery") {
      if (!session.riderId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como Eco-Rider." }, { status: 401 })
        );
      }
      const res = await validateDeliveryPinByRider(
        session.riderId,
        String(body.orderId || ""),
        String(body.pin || "")
      );
      if (!res.ok) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(res.error) }, { status: 400 })
        );
      }
      const orders = await listOrdersForSession(session);
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "Entrega completada con Doble PIN. +1 Punto Dohmi para el vecino.",
          orders,
        })
      );
    }

    return applyNoStoreHeaders(
      NextResponse.json({ error: "Operación no válida." }, { status: 400 })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
