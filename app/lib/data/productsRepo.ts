import { Product, ProductCategory } from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";
import { findUserById } from "./usersRepo";

interface DbProductRow {
  id: string;
  seller_id: string;
  seller_slug?: string | null;
  seller_name: string;
  seller_phone?: string | null;
  seller_avatar_url?: string | null;
  seller_zone_id?: string | null;
  seller_address?: string | null;
  seller_schedule?: string | null;
  name: string;
  category: ProductCategory;
  price_bs: number;
  image_url: string;
  description?: string | null;
  active: boolean;
  created_at: string;
}

function mapProduct(
  row: DbProductRow,
  meta?: {
    isOpen?: boolean;
    isCertified?: boolean;
    personalQrUrl?: string;
    isBlocked?: boolean;
  }
): Product {
  return {
    id: row.id,
    sellerId: row.seller_id,
    sellerSlug: row.seller_slug ?? null,
    sellerName: row.seller_name,
    sellerPhone: row.seller_phone ?? null,
    sellerAvatarUrl: row.seller_avatar_url ?? "",
    sellerZoneId: row.seller_zone_id ?? null,
    sellerAddress: row.seller_address ?? "",
    sellerSchedule: row.seller_schedule ?? "",
    sellerIsOpen: meta?.isOpen ?? true,
    sellerIsCertified: meta?.isCertified ?? false,
    sellerPersonalQrUrl: meta?.personalQrUrl ?? "",
    name: row.name,
    category: row.category || "Comida",
    priceBs: Number(row.price_bs),
    imageUrl: row.image_url,
    description: row.description ?? "",
    active: Boolean(row.active),
    createdAt: row.created_at,
  };
}

export async function listProducts(options: {
  includeClosed?: boolean;
  merchantId?: string;
  caseraSlug?: string;
} = {}): Promise<Product[]> {
  const filters: string[] = ["select=*", "active=eq.true", "order=created_at.desc"];
  if (options.merchantId) {
    filters.push(`seller_id=eq.${encodeURIComponent(options.merchantId)}`);
  }
  if (options.caseraSlug) {
    filters.push(`seller_slug=eq.${encodeURIComponent(options.caseraSlug.toLowerCase())}`);
  }

  const dbRows = await supabaseRest<DbProductRow[]>("products", {
    query: filters.join("&"),
  });

  if (dbRows) {
    type MerchantMetaRow = {
      id: string;
      is_open: boolean;
      is_certified_casera: boolean;
      personal_qr_url: string;
      is_blocked?: boolean | null;
    };
    const merchantMeta =
      (await supabaseRest<MerchantMetaRow[]>("users", {
        query:
          "select=id,is_open,is_certified_casera,personal_qr_url,is_blocked&role=eq.merchant",
      })) ??
      (await supabaseRest<MerchantMetaRow[]>("users", {
        query: "select=id,is_open,is_certified_casera,personal_qr_url&role=eq.merchant",
      }));

    const metaMap = new Map(
      (merchantMeta || []).map((m) => [
        m.id,
        {
          isOpen: m.is_open,
          isCertified: m.is_certified_casera,
          personalQrUrl: m.personal_qr_url,
          isBlocked: Boolean(m.is_blocked),
        },
      ])
    );

    return dbRows
      .filter((row) => !metaMap.get(row.seller_id)?.isBlocked)
      .map((row) => mapProduct(row, metaMap.get(row.seller_id)))
      .filter((p) => (options.includeClosed ? true : p.sellerIsOpen !== false));
  }

  const store = getMemoryStore();
  return store.products
    .filter((p) => p.active)
    .filter((p) => {
      const seller = store.users.find((u) => u.id === p.sellerId);
      return !seller?.isBlocked;
    })
    .map((p) => {
      const seller = store.users.find((u) => u.id === p.sellerId);
      return {
        ...p,
        sellerSlug: seller?.slug ?? p.sellerSlug,
        sellerName: seller?.storeName || seller?.name || p.sellerName,
        sellerZoneId: seller?.zoneId ?? p.sellerZoneId,
        sellerAddress: seller?.address ?? p.sellerAddress,
        sellerSchedule: seller?.schedule ?? p.sellerSchedule,
        sellerAvatarUrl: seller?.avatarUrl ?? p.sellerAvatarUrl,
        sellerIsOpen: seller?.isOpen ?? true,
        sellerIsCertified: Boolean(seller?.isCertifiedCasera),
        sellerPersonalQrUrl: seller?.personalQrUrl ?? "",
      };
    })
    .filter((p) => (options.merchantId ? p.sellerId === options.merchantId : true))
    .filter((p) =>
      options.caseraSlug
        ? (p.sellerSlug || "").toLowerCase() === options.caseraSlug.toLowerCase()
        : true
    )
    .filter((p) => (options.includeClosed ? true : p.sellerIsOpen !== false));
}

export async function createProduct(
  merchantId: string,
  input: {
    name: string;
    priceBs: number;
    category: ProductCategory;
    description: string;
    imageUrl: string;
  }
): Promise<{ ok: boolean; product?: Product; error?: string }> {
  const seller = await findUserById(merchantId);
  if (!seller || seller.role !== "merchant") {
    return { ok: false, error: "Debes iniciar sesión como Casera." };
  }

  const id = `prd-${Date.now()}`;
  const sellerName = seller.storeName || seller.name;
  const payload = {
    id,
    seller_id: merchantId,
    seller_slug: seller.slug ?? null,
    seller_name: sellerName,
    seller_phone: seller.phone ?? null,
    seller_avatar_url: seller.avatarUrl ?? "",
    seller_zone_id: seller.zoneId ?? null,
    seller_address: seller.address ?? "",
    seller_schedule: seller.schedule ?? "",
    name: input.name.trim(),
    category: input.category,
    price_bs: Math.round(input.priceBs),
    image_url: input.imageUrl,
    description: input.description.trim() || `${input.name.trim()} — Producto fresco del barrio.`,
    active: true,
  };

  const inserted = await supabaseRest<DbProductRow[]>("products", {
    method: "POST",
    prefer: "return=representation",
    body: payload,
  });
  if (inserted && inserted[0]) {
    return {
      ok: true,
      product: mapProduct(inserted[0], {
        isOpen: seller.isOpen,
        isCertified: seller.isCertifiedCasera,
        personalQrUrl: seller.personalQrUrl,
      }),
    };
  }

  const product: Product = {
    id,
    sellerId: merchantId,
    sellerSlug: seller.slug ?? null,
    sellerName,
    sellerPhone: seller.phone ?? null,
    sellerAvatarUrl: seller.avatarUrl ?? "",
    sellerZoneId: seller.zoneId ?? null,
    sellerAddress: seller.address ?? "",
    sellerSchedule: seller.schedule ?? "",
    sellerIsOpen: seller.isOpen ?? true,
    sellerIsCertified: Boolean(seller.isCertifiedCasera),
    sellerPersonalQrUrl: seller.personalQrUrl ?? "",
    name: payload.name,
    category: input.category,
    priceBs: payload.price_bs,
    imageUrl: payload.image_url,
    description: payload.description,
    active: true,
    createdAt: new Date().toISOString(),
  };
  getMemoryStore().products.unshift(product);
  return { ok: true, product };
}

export async function updateProduct(
  merchantId: string,
  productId: string,
  patch: {
    name?: string;
    priceBs?: number;
    category?: ProductCategory;
    description?: string;
    imageUrl?: string;
  }
): Promise<{ ok: boolean; error?: string }> {
  const body: Record<string, unknown> = {};
  if (patch.name?.trim()) body.name = patch.name.trim();
  if (patch.priceBs && patch.priceBs > 0) body.price_bs = Math.round(patch.priceBs);
  if (patch.category) body.category = patch.category;
  if (patch.description !== undefined) body.description = patch.description.trim();
  if (patch.imageUrl) body.image_url = patch.imageUrl;

  const updated = await supabaseRest<DbProductRow[]>("products", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(productId)}&seller_id=eq.${encodeURIComponent(merchantId)}`,
    prefer: "return=representation",
    body,
  });
  if (updated && updated.length > 0) return { ok: true };

  const mem = getMemoryStore().products.find(
    (p) => p.id === productId && p.sellerId === merchantId
  );
  if (!mem) return { ok: false, error: "Producto no encontrado." };
  if (patch.name?.trim()) mem.name = patch.name.trim();
  if (patch.priceBs && patch.priceBs > 0) mem.priceBs = Math.round(patch.priceBs);
  if (patch.category) mem.category = patch.category;
  if (patch.description !== undefined) mem.description = patch.description.trim();
  if (patch.imageUrl) mem.imageUrl = patch.imageUrl;
  return { ok: true };
}

export async function deleteProduct(
  merchantId: string,
  productId: string
): Promise<{ ok: boolean; error?: string }> {
  const updated = await supabaseRest<DbProductRow[]>("products", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(productId)}&seller_id=eq.${encodeURIComponent(merchantId)}`,
    prefer: "return=representation",
    body: { active: false },
  });
  if (updated && updated.length > 0) return { ok: true };

  const store = getMemoryStore();
  const idx = store.products.findIndex(
    (p) => p.id === productId && p.sellerId === merchantId
  );
  if (idx === -1) return { ok: false, error: "Producto no encontrado." };
  store.products.splice(idx, 1);
  return { ok: true };
}
