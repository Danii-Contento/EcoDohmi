import { NextRequest, NextResponse } from "next/server";
import {
  getSessionUsers,
  loginByRolePhonePin,
  quickNeighborLogin,
  registerMerchant,
  registerOrUpdateRider,
  updateBuyerProfile,
  updateMerchantSettings,
} from "@/app/lib/data/usersRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  applyNoStoreHeaders,
  applySessionCookie,
  createEmptySession,
  createExclusiveBuyerSession,
  createExclusiveMerchantSession,
  createExclusiveRiderSession,
  readSession,
} from "@/app/lib/session";
import { RiderVehicleType } from "@/app/types/ecodohmi";

export async function GET(request: NextRequest) {
  try {
    const session = readSession(request);
    const state = await getSessionUsers(session);
    return applyNoStoreHeaders(NextResponse.json(state));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    const body = await request.json();
    const { action } = body;

    if (
      action === "logout" ||
      action === "buyer_logout" ||
      action === "merchant_logout" ||
      action === "rider_logout"
    ) {
      const res = NextResponse.json({ buyer: null, merchant: null, rider: null });
      return applySessionCookie(res, createEmptySession());
    }

    if (action === "quick_neighbor_login") {
      const result = await quickNeighborLogin({
        name: String(body.name || ""),
        phone: String(body.phone || ""),
        pin: String(body.pin || ""),
        zoneId: body.zoneId ? String(body.zoneId) : undefined,
        deliveryAddress: body.deliveryAddress ? String(body.deliveryAddress) : undefined,
      });
      if (!result.ok || !result.buyer) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      const res = NextResponse.json({
        buyer: result.buyer,
        merchant: null,
        rider: null,
      });
      return applySessionCookie(res, createExclusiveBuyerSession(result.buyer.id));
    }

    if (action === "buyer_update_profile") {
      if (!session.buyerId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como vecino." }, { status: 401 })
        );
      }
      const result = await updateBuyerProfile(session.buyerId, {
        name: body.name !== undefined ? String(body.name) : undefined,
        zoneId: body.zoneId ? String(body.zoneId) : undefined,
        deliveryAddress:
          body.deliveryAddress !== undefined ? String(body.deliveryAddress) : undefined,
      });
      if (!result.ok || !result.buyer) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "Datos actualizados correctamente.",
          buyer: result.buyer,
        })
      );
    }

    if (action === "merchant_register") {
      const result = await registerMerchant({
        ownerName: String(body.ownerName || ""),
        storeName: String(body.storeName || ""),
        phone: String(body.phone || ""),
        pin: String(body.pin || ""),
        zoneId: body.zoneId ? String(body.zoneId) : undefined,
        address: body.address ? String(body.address) : undefined,
      });
      if (!result.ok || !result.merchant) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      const res = NextResponse.json({
        buyer: null,
        merchant: result.merchant,
        rider: null,
      });
      return applySessionCookie(res, createExclusiveMerchantSession(result.merchant.id));
    }

    if (action === "merchant_login") {
      const result = await loginByRolePhonePin(
        "merchant",
        String(body.phone || ""),
        String(body.pin || "")
      );
      if (!result.ok || !result.user) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 401 })
        );
      }
      const res = NextResponse.json({
        buyer: null,
        merchant: result.user,
        rider: null,
      });
      return applySessionCookie(res, createExclusiveMerchantSession(result.user.id));
    }

    if (action === "merchant_update_settings" || action === "merchant_toggle_open") {
      if (!session.merchantId) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
        );
      }
      const result = await updateMerchantSettings(session.merchantId, {
        ...(body.storeName !== undefined ? { storeName: String(body.storeName) } : {}),
        ...(body.storeDescription !== undefined
          ? { storeDescription: String(body.storeDescription) }
          : {}),
        ...(body.zoneId !== undefined ? { zoneId: String(body.zoneId) } : {}),
        ...(body.address !== undefined ? { address: String(body.address) } : {}),
        ...(body.schedule !== undefined ? { schedule: String(body.schedule) } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: String(body.avatarUrl) } : {}),
        ...(body.personalQrUrl !== undefined
          ? { personalQrUrl: String(body.personalQrUrl) }
          : {}),
        ...(typeof body.isOpen === "boolean" ? { isOpen: body.isOpen } : {}),
        ...(typeof body.digitalKitPaid === "boolean"
          ? {
              digitalKitPaid: body.digitalKitPaid,
              digitalKitAmountBs: Number(body.digitalKitAmountBs || 40),
            }
          : {}),
      });
      if (!result.ok || !result.merchant) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({
          message: "Datos de tu tienda actualizados.",
          merchant: result.merchant,
        })
      );
    }

    if (action === "rider_login") {
      const result = await loginByRolePhonePin(
        "rider",
        String(body.phone || ""),
        String(body.pin || "")
      );
      if (!result.ok || !result.user) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 401 })
        );
      }
      const res = NextResponse.json({
        buyer: null,
        merchant: null,
        rider: result.user,
      });
      return applySessionCookie(res, createExclusiveRiderSession(result.user.id));
    }

    if (action === "rider_register") {
      const vehicle: RiderVehicleType =
        body.vehicleType === "moto_electrica"
          ? "moto_electrica"
          : body.vehicleType === "pie"
          ? "pie"
          : "bicicleta";
      const result = await registerOrUpdateRider({
        name: String(body.name || ""),
        phone: String(body.phone || ""),
        pin: String(body.pin || ""),
        zoneId: body.zoneId ? String(body.zoneId) : undefined,
        address: body.address ? String(body.address) : undefined,
        ciNumber: String(body.ciNumber || ""),
        vehicleType: vehicle,
      });
      if (!result.ok || !result.rider) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      const res = NextResponse.json({
        buyer: null,
        merchant: null,
        rider: result.rider,
      });
      return applySessionCookie(res, createExclusiveRiderSession(result.rider.id));
    }

    return applyNoStoreHeaders(
      NextResponse.json({ error: "Operación no reconocida." }, { status: 400 })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
