import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  adminCreateProduct,
  adminDeleteMerchantStore,
  adminDeleteProduct,
  adminToggleMerchantCertified,
  adminToggleMerchantOpen,
  adminToggleUserBlocked,
  adminUpdateApplicationStatus,
  getAdminOverview,
} from "@/app/lib/data/adminRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  applyNoStoreHeaders,
  applySessionCookie,
  createAdminSession,
  createEmptySession,
  readSession,
} from "@/app/lib/session";
import { PartnerApplicationStatus, ProductCategory } from "@/app/types/ecodohmi";

const ALLOWED_CATEGORIES: ReadonlyArray<ProductCategory> = [
  "Comida",
  "Panadería",
  "Abarrotes",
  "Frescos",
  "Servicios",
];

function sanitizeCategory(raw?: string): ProductCategory {
  if (raw && (ALLOWED_CATEGORIES as ReadonlyArray<string>).includes(raw)) {
    return raw as ProductCategory;
  }
  return "Comida";
}

function verifyAdminPin(rawPin: string): boolean {
  const expected = (process.env.ECODOHMI_ADMIN_PIN || "0000").trim();
  const provided = String(rawPin || "").trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.isAdmin) {
      return applyNoStoreHeaders(
        NextResponse.json({ authenticated: false })
      );
    }
    const overview = await getAdminOverview();
    return applyNoStoreHeaders(
      NextResponse.json({ authenticated: true, ...overview })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ authenticated: false, error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "admin_login") {
      if (!verifyAdminPin(String(body.pin || ""))) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "PIN maestro incorrecto." }, { status: 401 })
        );
      }
      const overview = await getAdminOverview();
      const response = NextResponse.json({ authenticated: true, ...overview });
      return applySessionCookie(response, createAdminSession());
    }

    if (action === "admin_logout") {
      const response = NextResponse.json({ authenticated: false });
      return applySessionCookie(response, createEmptySession());
    }

    const session = readSession(request);
    if (!session.isAdmin) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Acceso maestro requerido." }, { status: 401 })
      );
    }

    if (action === "create_product") {
      const res = await adminCreateProduct({
        sellerId: String(body.sellerId || ""),
        name: String(body.name || ""),
        priceBs: Number(body.priceBs),
        category: sanitizeCategory(body.category),
        description: String(body.description || ""),
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
      });
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "delete_product") {
      const res = await adminDeleteProduct(String(body.productId || ""));
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "delete_store") {
      const res = await adminDeleteMerchantStore(String(body.merchantId || ""));
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "toggle_block_user") {
      const res = await adminToggleUserBlocked(
        String(body.userId || ""),
        Boolean(body.blocked)
      );
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "toggle_store_open") {
      const res = await adminToggleMerchantOpen(
        String(body.merchantId || ""),
        Boolean(body.isOpen)
      );
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "toggle_store_certified") {
      const res = await adminToggleMerchantCertified(
        String(body.merchantId || ""),
        Boolean(body.certified)
      );
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else if (action === "update_application_status") {
      const status = String(body.status || "") as PartnerApplicationStatus;
      if (!["approved", "rejected", "pending_visit"].includes(status)) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Estado de solicitud inválido." }, { status: 400 })
        );
      }
      const res = await adminUpdateApplicationStatus(String(body.appId || ""), status);
      if (!res.ok) {
        return applyNoStoreHeaders(NextResponse.json({ error: res.error }, { status: 400 }));
      }
    } else {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Acción administrativa desconocida." }, { status: 400 })
      );
    }

    const overview = await getAdminOverview();
    return applyNoStoreHeaders(NextResponse.json({ authenticated: true, ...overview }));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
