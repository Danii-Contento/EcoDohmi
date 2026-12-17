import {
  Order,
  PartnerApplication,
  PartnerApplicationStatus,
  Product,
  ProductCategory,
  SolidarityStats,
  User,
} from "@/app/types/ecodohmi";
import { makeFoodIllustration } from "./demoIllustrations";
import { getMemoryStore } from "./memorySeed";
import { DbOrderRow, mapOrderRow } from "./orderMappers";
import { createProduct, listProducts } from "./productsRepo";
import { getSolidarityStats } from "./solidarityRepo";
import { supabaseRest } from "./supabaseRest";
import { DbUserRow, mapDbRowToUser, stripPin } from "./userMappers";

interface DbPartnerAppRow {
  id: string;
  user_id?: string | null;
  application_role: "rider" | "padrino";
  full_name: string;
  phone: string;
  ci_number: string;
  zone_id: string;
  vehicle_type?: "bicicleta" | "moto_electrica" | "pie" | null;
  visit_date: string;
  visit_slot: string;
  bonus_scheme_summary: string;
  status: PartnerApplicationStatus;
  created_at: string;
}

export interface AdminOverview {
  users: User[];
  products: Product[];
  orders: Order[];
  applications: PartnerApplication[];
  solidarityStats: SolidarityStats;
}

function mapApp(row: DbPartnerAppRow): PartnerApplication {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    applicationRole: row.application_role,
    fullName: row.full_name,
    phone: row.phone,
    ciNumber: row.ci_number,
    zoneId: row.zone_id,
    vehicleType: row.vehicle_type ?? null,
    visitDate: row.visit_date,
    visitSlot: row.visit_slot,
    bonusSchemeSummary: row.bonus_scheme_summary,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [userRows, orderRows, appRows, products, solidarityStats] =
    await Promise.all([
      supabaseRest<DbUserRow[]>("users", {
        query: "select=*&order=created_at.desc",
      }),
      supabaseRest<DbOrderRow[]>("orders", {
        query: "select=*&order=created_at.desc&limit=100",
      }),
      supabaseRest<DbPartnerAppRow[]>("partner_applications", {
        query: "select=*&order=created_at.desc&limit=100",
      }),
      listProducts({ includeClosed: true }),
      getSolidarityStats(),
    ]);

  const mem = getMemoryStore();

  const users: User[] = userRows
    ? userRows.map((row) => mapDbRowToUser(row, false, 0))
    : mem.users.map((u) => stripPin(u, false, u.loyaltyPoints ?? 0));

  const orders: Order[] = orderRows
    ? orderRows.map(mapOrderRow)
    : [...mem.orders].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );

  const applications: PartnerApplication[] = appRows
    ? appRows.map(mapApp)
    : [...mem.partnerApplications].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );

  return { users, products, orders, applications, solidarityStats };
}

export async function adminCreateProduct(input: {
  sellerId: string;
  name: string;
  priceBs: number;
  category: ProductCategory;
  description: string;
  imageUrl?: string;
}): Promise<{ ok: boolean; product?: Product; error?: string }> {
  const cleanName = input.name.trim();
  if (!input.sellerId) {
    return { ok: false, error: "Selecciona una Casera para asignar el producto." };
  }
  if (!cleanName || !Number.isFinite(input.priceBs) || input.priceBs <= 0) {
    return { ok: false, error: "Nombre y precio en Bs mayor a 0 son obligatorios." };
  }

  const fallbackKind =
    input.category === "Panadería"
      ? "bread"
      : input.category === "Abarrotes"
      ? "bag"
      : "bowl";
  const safeImageUrl =
    (input.imageUrl || "").trim() || makeFoodIllustration(fallbackKind, cleanName);

  return createProduct(input.sellerId, {
    name: cleanName,
    priceBs: input.priceBs,
    category: input.category,
    description: input.description,
    imageUrl: safeImageUrl,
  });
}

export async function adminDeleteProduct(
  productId: string
): Promise<{ ok: boolean; error?: string }> {
  const updated = await supabaseRest<Array<{ id: string }>>("products", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(productId)}`,
    prefer: "return=representation",
    body: { active: false },
  });
  if (updated && updated.length > 0) return { ok: true };

  const store = getMemoryStore();
  const idx = store.products.findIndex((p) => p.id === productId);
  if (idx === -1) return { ok: false, error: "Producto no encontrado." };
  store.products.splice(idx, 1);
  return { ok: true };
}

export async function adminDeleteMerchantStore(
  merchantId: string
): Promise<{ ok: boolean; error?: string }> {
  await supabaseRest<Array<{ id: string }>>("products", {
    method: "PATCH",
    query: `seller_id=eq.${encodeURIComponent(merchantId)}`,
    body: { active: false },
  });

  const deletedUser = await supabaseRest<Array<{ id: string }>>("users", {
    method: "DELETE",
    query: `id=eq.${encodeURIComponent(merchantId)}&role=eq.merchant`,
    prefer: "return=representation",
  });
  if (deletedUser && deletedUser.length > 0) return { ok: true };

  const store = getMemoryStore();
  const userIdx = store.users.findIndex(
    (u) => u.id === merchantId && u.role === "merchant"
  );
  if (userIdx === -1) return { ok: false, error: "Puesto no encontrado." };

  store.users.splice(userIdx, 1);
  store.products = store.products.filter((p) => p.sellerId !== merchantId);
  return { ok: true };
}

export async function adminToggleUserBlocked(
  userId: string,
  blocked: boolean
): Promise<{ ok: boolean; error?: string }> {
  const store = getMemoryStore();
  const existingDb = await supabaseRest<DbUserRow[]>("users", {
    query: `select=id,role&id=eq.${encodeURIComponent(userId)}&limit=1`,
  });

  if (existingDb && existingDb.length > 0) {
    const role = existingDb[0].role;
    const body: Record<string, unknown> = {
      is_blocked: blocked,
      updated_at: new Date().toISOString(),
    };
    if (blocked && role === "merchant") body.is_open = false;
    if (blocked && role === "rider") body.rider_verified = false;
    if (!blocked && role === "rider") body.rider_verified = true;

    const patched = await supabaseRest<DbUserRow[]>("users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      prefer: "return=representation",
      body,
    });
    if (patched && patched.length > 0) return { ok: true };

    // Fallback si la columna is_blocked aún no existe en Supabase
    const fallbackBody: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
      ...(role === "merchant" ? { is_open: !blocked } : {}),
      ...(role === "rider" ? { rider_verified: !blocked } : {}),
    };
    await supabaseRest<DbUserRow[]>("users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: fallbackBody,
    });
    return { ok: true };
  }

  const mem = store.users.find((u) => u.id === userId);
  if (!mem) return { ok: false, error: "Cuenta no encontrada." };
  mem.isBlocked = blocked;
  if (mem.role === "merchant") {
    mem.isOpen = !blocked;
    for (const prod of store.products) {
      if (prod.sellerId === userId) prod.sellerIsOpen = !blocked;
    }
  }
  if (mem.role === "rider") {
    mem.riderVerified = !blocked;
  }
  return { ok: true };
}

export async function adminToggleMerchantOpen(
  merchantId: string,
  isOpen: boolean
): Promise<{ ok: boolean; error?: string }> {
  const updated = await supabaseRest<DbUserRow[]>("users", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(merchantId)}&role=eq.merchant`,
    prefer: "return=representation",
    body: { is_open: isOpen, updated_at: new Date().toISOString() },
  });
  if (updated && updated.length > 0) return { ok: true };

  const store = getMemoryStore();
  const mem = store.users.find((u) => u.id === merchantId && u.role === "merchant");
  if (!mem) return { ok: false, error: "Puesto no encontrado." };
  mem.isOpen = isOpen;
  for (const prod of store.products) {
    if (prod.sellerId === merchantId) prod.sellerIsOpen = isOpen;
  }
  return { ok: true };
}

export async function adminToggleMerchantCertified(
  merchantId: string,
  certified: boolean
): Promise<{ ok: boolean; error?: string }> {
  const updated = await supabaseRest<DbUserRow[]>("users", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(merchantId)}&role=eq.merchant`,
    prefer: "return=representation",
    body: { is_certified_casera: certified, updated_at: new Date().toISOString() },
  });
  if (updated && updated.length > 0) return { ok: true };

  const store = getMemoryStore();
  const mem = store.users.find((u) => u.id === merchantId && u.role === "merchant");
  if (!mem) return { ok: false, error: "Puesto no encontrado." };
  mem.isCertifiedCasera = certified;
  for (const prod of store.products) {
    if (prod.sellerId === merchantId) prod.sellerIsCertified = certified;
  }
  return { ok: true };
}

export async function adminUpdateApplicationStatus(
  appId: string,
  status: PartnerApplicationStatus
): Promise<{ ok: boolean; error?: string }> {
  const updated = await supabaseRest<DbPartnerAppRow[]>("partner_applications", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(appId)}`,
    prefer: "return=representation",
    body: { status },
  });
  if (updated && updated.length > 0) return { ok: true };

  const mem = getMemoryStore().partnerApplications.find((a) => a.id === appId);
  if (!mem) return { ok: false, error: "Solicitud no encontrada." };
  mem.status = status;
  return { ok: true };
}
