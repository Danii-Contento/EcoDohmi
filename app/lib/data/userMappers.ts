import { EcoDohmiSession } from "@/app/lib/session";
import { DEFAULT_EL_ALTO_ZONE_ID } from "@/app/lib/zonesElAlto";
import { RiderVehicleType, User } from "@/app/types/ecodohmi";
import { getMemoryStore, StoredUserRecord } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";

export interface DbUserRow {
  id: string;
  role: "buyer" | "merchant" | "rider";
  name: string;
  slug?: string | null;
  store_name?: string | null;
  store_description?: string | null;
  zone_id?: string | null;
  address?: string | null;
  delivery_address?: string | null;
  schedule?: string | null;
  avatar_url?: string | null;
  personal_qr_url?: string | null;
  profile_completed?: boolean | null;
  phone?: string | null;
  password_pin?: string | null;
  email?: string | null;
  is_open?: boolean | null;
  digital_kit_paid?: boolean | null;
  digital_kit_amount_bs?: number | null;
  digital_kit_paid_at?: string | null;
  is_certified_casera?: boolean | null;
  completed_orders_count?: number | null;
  ci_number?: string | null;
  vehicle_type?: RiderVehicleType | null;
  selfie_url?: string | null;
  ci_photo_url?: string | null;
  rider_verified?: boolean | null;
  is_blocked?: boolean | null;
  created_at?: string | null;
}

export function mapDbRowToUser(
  row: DbUserRow,
  isLoggedIn: boolean,
  loyaltyPoints = 0
): User {
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    slug: row.slug ?? null,
    storeName: row.store_name ?? null,
    storeDescription: row.store_description ?? "",
    zoneId: row.zone_id ?? DEFAULT_EL_ALTO_ZONE_ID,
    address: row.address ?? "",
    deliveryAddress: row.delivery_address ?? "",
    schedule: row.schedule ?? "",
    avatarUrl: row.avatar_url ?? "",
    personalQrUrl: row.personal_qr_url ?? "",
    profileCompleted: Boolean(row.profile_completed),
    phone: row.phone ?? undefined,
    hasPin: Boolean(row.password_pin),
    email: row.email ?? undefined,
    isLoggedIn,
    isBlocked: Boolean(row.is_blocked),
    isOpen: row.is_open ?? true,
    digitalKitPaid: Boolean(row.digital_kit_paid),
    digitalKitAmountBs: Number(row.digital_kit_amount_bs ?? 0),
    digitalKitPaidAt: row.digital_kit_paid_at ?? null,
    isCertifiedCasera: Boolean(row.is_certified_casera),
    completedOrdersCount: Number(row.completed_orders_count ?? 0),
    ciNumber: row.ci_number ?? "",
    vehicleType: row.vehicle_type ?? "bicicleta",
    selfieUrl: row.selfie_url ?? "",
    ciPhotoUrl: row.ci_photo_url ?? "",
    riderVerified: Boolean(row.rider_verified),
    loyaltyPoints,
    createdAt: row.created_at ?? undefined,
  };
}

export function stripPin(
  rec: StoredUserRecord,
  isLoggedIn: boolean,
  loyaltyPoints = 0
): User {
  const { passwordPin: _omit, ...rest } = rec;
  return { ...rest, isLoggedIn, hasPin: Boolean(_omit), loyaltyPoints };
}

export async function getLoyaltyPointsForUser(userId: string): Promise<number> {
  const rows = await supabaseRest<Array<{ completed_deliveries_points: number }>>(
    "loyalty_stamps",
    {
      query: `select=completed_deliveries_points&user_id=eq.${encodeURIComponent(userId)}&limit=1`,
    }
  );
  if (rows && rows.length > 0) {
    return Number(rows[0].completed_deliveries_points ?? 0);
  }
  const mem = getMemoryStore().loyaltyStamps.find((s) => s.userId === userId);
  return mem?.completedDeliveriesPoints ?? 0;
}

export async function findUserById(id: string): Promise<User | null> {
  const rows = await supabaseRest<DbUserRow[]>("users", {
    query: `select=*&id=eq.${encodeURIComponent(id)}&limit=1`,
  });
  if (rows && rows.length > 0) {
    const pts = await getLoyaltyPointsForUser(id);
    return mapDbRowToUser(rows[0], true, pts);
  }
  const mem = getMemoryStore().users.find((u) => u.id === id);
  if (!mem) return null;
  const pts = await getLoyaltyPointsForUser(id);
  return stripPin(mem, true, pts);
}

export async function getMerchantBySlug(slug: string): Promise<User | null> {
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;
  const rows = await supabaseRest<DbUserRow[]>("users", {
    query: `select=*&role=eq.merchant&slug=eq.${encodeURIComponent(clean)}&limit=1`,
  });
  if (rows && rows.length > 0) {
    return mapDbRowToUser(rows[0], false, 0);
  }
  const mem = getMemoryStore().users.find(
    (u) => u.role === "merchant" && (u.slug || "").toLowerCase() === clean
  );
  return mem ? stripPin(mem, false, 0) : null;
}

export async function getSessionUsers(session: EcoDohmiSession): Promise<{
  buyer: User | null;
  merchant: User | null;
  rider: User | null;
}> {
  const [buyer, merchant, rider] = await Promise.all([
    session.buyerId ? findUserById(session.buyerId) : Promise.resolve(null),
    session.merchantId ? findUserById(session.merchantId) : Promise.resolve(null),
    session.riderId ? findUserById(session.riderId) : Promise.resolve(null),
  ]);
  return { buyer, merchant, rider };
}
