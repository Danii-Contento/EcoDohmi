import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export {
  areSameBolivianPhone,
  extractBolivianLocalDigits,
  isValidBolivianPhone,
  normalizeBolivianPhone,
} from "./phone";

export const SESSION_COOKIE_NAME = "ecodohmi_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 días

export interface EcoDohmiSession {
  buyerId?: string;
  merchantId?: string;
  riderId?: string;
  isAdmin?: boolean;
}

function getHmacSecret(): string {
  return (
    process.env.ECODOHMI_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "ecodohmi-elalto-session-key-2026"
  ).trim();
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createEmptySession(): EcoDohmiSession {
  return {};
}

export function createExclusiveBuyerSession(buyerId: string): EcoDohmiSession {
  const clean = String(buyerId || "").trim();
  return clean ? { buyerId: clean } : {};
}

export function createExclusiveMerchantSession(
  merchantId: string
): EcoDohmiSession {
  const clean = String(merchantId || "").trim();
  return clean ? { merchantId: clean } : {};
}

export function createExclusiveRiderSession(riderId: string): EcoDohmiSession {
  const clean = String(riderId || "").trim();
  return clean ? { riderId: clean } : {};
}

export function createAdminSession(): EcoDohmiSession {
  return { isAdmin: true };
}

function normalizeExclusiveSession(raw: EcoDohmiSession): EcoDohmiSession {
  if (raw.isAdmin) return { isAdmin: true };
  if (raw.merchantId) return createExclusiveMerchantSession(raw.merchantId);
  if (raw.riderId) return createExclusiveRiderSession(raw.riderId);
  if (raw.buyerId) return createExclusiveBuyerSession(raw.buyerId);
  return {};
}

export function serializeSession(session: EcoDohmiSession): string {
  const clean = normalizeExclusiveSession(session);
  const payloadB64 = Buffer.from(JSON.stringify(clean), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function parseSessionCookie(rawCookie?: string | null): EcoDohmiSession {
  if (!rawCookie || typeof rawCookie !== "string") return {};
  const dotIdx = rawCookie.indexOf(".");
  if (dotIdx <= 0) return {};

  const payloadB64 = rawCookie.slice(0, dotIdx);
  const providedSig = rawCookie.slice(dotIdx + 1);
  if (!payloadB64 || !providedSig) return {};

  try {
    const expectedSig = signPayload(payloadB64);
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return {};
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Record<string, unknown>;

    const session: EcoDohmiSession = {};
    if (decoded.isAdmin === true) {
      session.isAdmin = true;
    }
    if (typeof decoded.buyerId === "string" && decoded.buyerId.trim()) {
      session.buyerId = decoded.buyerId.trim();
    }
    if (typeof decoded.merchantId === "string" && decoded.merchantId.trim()) {
      session.merchantId = decoded.merchantId.trim();
    }
    if (typeof decoded.riderId === "string" && decoded.riderId.trim()) {
      session.riderId = decoded.riderId.trim();
    }
    return normalizeExclusiveSession(session);
  } catch {
    return {};
  }
}

export function readSession(request: NextRequest): EcoDohmiSession {
  const raw = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return parseSessionCookie(raw);
}

export function applyNoStoreHeaders<T>(
  response: NextResponse<T>
): NextResponse<T> {
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private"
  );
  response.headers.set("Pragma", "no-cache");
  return response;
}

export function applySessionCookie<T>(
  response: NextResponse<T>,
  session: EcoDohmiSession
): NextResponse<T> {
  const exclusive = normalizeExclusiveSession(session);
  const isEmpty =
    !exclusive.buyerId &&
    !exclusive.merchantId &&
    !exclusive.riderId &&
    !exclusive.isAdmin;

  applyNoStoreHeaders(response);

  if (isEmpty) {
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  }

  response.cookies.set(SESSION_COOKIE_NAME, serializeSession(exclusive), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
