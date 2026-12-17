import { areSameBolivianPhone, normalizeBolivianPhone } from "@/app/lib/phone";
import { DEFAULT_EL_ALTO_ZONE_ID, slugifyStoreName } from "@/app/lib/zonesElAlto";
import { RiderVehicleType, User } from "@/app/types/ecodohmi";
import { getMemoryStore, StoredUserRecord } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";
import {
  DbUserRow,
  getLoyaltyPointsForUser,
  mapDbRowToUser,
  stripPin,
} from "./userMappers";

export {
  findUserById,
  getLoyaltyPointsForUser,
  getMerchantBySlug,
  getSessionUsers,
} from "./userMappers";

export async function quickNeighborLogin(input: {
  name: string;
  phone: string;
  pin: string;
  zoneId?: string;
  deliveryAddress?: string;
}): Promise<{ ok: boolean; buyer?: User; error?: string }> {
  const phone = normalizeBolivianPhone(input.phone);
  if (!phone) return { ok: false, error: "Ingresa tu celular boliviano de 8 dígitos." };
  const pin = input.pin.replace(/\D/g, "").slice(0, 4);
  if (pin.length !== 4) return { ok: false, error: "Escribe un PIN de 4 dígitos." };
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Escribe tu nombre o apodo." };

  const existingDb = await supabaseRest<DbUserRow[]>("users", {
    query: `select=*&phone=eq.${encodeURIComponent(phone)}&limit=1`,
  });
  if (existingDb && existingDb.length > 0) {
    const row = existingDb[0];
    if (row.role !== "buyer") {
      return { ok: false, error: "Este celular pertenece a un puesto o repartidor." };
    }
    if (row.is_blocked) {
      return { ok: false, error: "Esta cuenta fue suspendida por administración." };
    }
    if (row.password_pin && row.password_pin !== pin) {
      return { ok: false, error: "PIN de 4 dígitos incorrecto para este celular." };
    }
    const pts = await getLoyaltyPointsForUser(row.id);
    return { ok: true, buyer: mapDbRowToUser(row, true, pts) };
  }

  const store = getMemoryStore();
  const existingMem = store.users.find((u) => areSameBolivianPhone(u.phone, phone));
  if (existingMem) {
    if (existingMem.role !== "buyer") {
      return { ok: false, error: "Este celular pertenece a un puesto o repartidor." };
    }
    if (existingMem.isBlocked) {
      return { ok: false, error: "Esta cuenta fue suspendida por administración." };
    }
    if (existingMem.passwordPin && existingMem.passwordPin !== pin) {
      return { ok: false, error: "PIN de 4 dígitos incorrecto para este celular." };
    }
    const pts = await getLoyaltyPointsForUser(existingMem.id);
    return { ok: true, buyer: stripPin(existingMem, true, pts) };
  }

  const id = `usr-${Date.now()}`;
  const zoneId = input.zoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const deliveryAddress = (input.deliveryAddress || "").trim();
  const created = await supabaseRest<DbUserRow[]>("users", {
    method: "POST",
    prefer: "return=representation",
    body: {
      id,
      role: "buyer",
      name,
      phone,
      password_pin: pin,
      zone_id: zoneId,
      address: deliveryAddress,
      delivery_address: deliveryAddress,
      profile_completed: Boolean(deliveryAddress),
    },
  });
  if (created && created[0]) {
    return { ok: true, buyer: mapDbRowToUser(created[0], true, 0) };
  }

  const memRec: StoredUserRecord = {
    id,
    role: "buyer",
    name,
    phone,
    passwordPin: pin,
    zoneId,
    address: deliveryAddress,
    deliveryAddress,
    profileCompleted: Boolean(deliveryAddress),
    isLoggedIn: true,
    hasPin: true,
    loyaltyPoints: 0,
    createdAt: new Date().toISOString(),
  };
  store.users.push(memRec);
  return { ok: true, buyer: stripPin(memRec, true, 0) };
}

export async function updateBuyerProfile(
  buyerId: string,
  patch: { name?: string; zoneId?: string; deliveryAddress?: string }
): Promise<{ ok: boolean; buyer?: User; error?: string }> {
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.name?.trim()) payload.name = patch.name.trim();
  if (patch.zoneId) payload.zone_id = patch.zoneId;
  if (patch.deliveryAddress !== undefined) {
    payload.delivery_address = patch.deliveryAddress.trim();
    payload.address = patch.deliveryAddress.trim();
    payload.profile_completed = Boolean(patch.deliveryAddress.trim());
  }

  const updated = await supabaseRest<DbUserRow[]>("users", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(buyerId)}`,
    prefer: "return=representation",
    body: payload,
  });
  if (updated && updated[0]) {
    const pts = await getLoyaltyPointsForUser(buyerId);
    return { ok: true, buyer: mapDbRowToUser(updated[0], true, pts) };
  }

  const mem = getMemoryStore().users.find((u) => u.id === buyerId);
  if (!mem) return { ok: false, error: "No encontramos tu perfil." };
  if (patch.name?.trim()) mem.name = patch.name.trim();
  if (patch.zoneId) mem.zoneId = patch.zoneId;
  if (patch.deliveryAddress !== undefined) {
    mem.deliveryAddress = patch.deliveryAddress.trim();
    mem.address = patch.deliveryAddress.trim();
    mem.profileCompleted = Boolean(mem.deliveryAddress);
  }
  const pts = await getLoyaltyPointsForUser(buyerId);
  return { ok: true, buyer: stripPin(mem, true, pts) };
}

export async function registerMerchant(input: {
  ownerName: string;
  storeName: string;
  phone: string;
  pin: string;
  zoneId?: string;
  address?: string;
}): Promise<{ ok: boolean; merchant?: User; error?: string }> {
  const phone = normalizeBolivianPhone(input.phone);
  if (!phone) return { ok: false, error: "Ingresa un celular boliviano de 8 dígitos." };
  const pin = input.pin.replace(/\D/g, "").slice(0, 4);
  if (pin.length !== 4) return { ok: false, error: "Elige un PIN de 4 dígitos." };
  const ownerName = input.ownerName.trim();
  const storeName = input.storeName.trim();
  if (!ownerName || !storeName) {
    return { ok: false, error: "Escribe tu nombre y el nombre de tu puesto." };
  }

  const id = `mer-${Date.now()}`;
  const slug = `${slugifyStoreName(storeName, id)}-${String(Date.now()).slice(-3)}`;
  const zoneId = input.zoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const address = (input.address || "").trim();

  const existingDb = await supabaseRest<DbUserRow[]>("users", {
    query: `select=id&phone=eq.${encodeURIComponent(phone)}&limit=1`,
  });
  if (existingDb && existingDb.length > 0) {
    return { ok: false, error: "Ese celular ya está registrado. Inicia sesión con tu PIN." };
  }

  const store = getMemoryStore();
  if (store.users.some((u) => areSameBolivianPhone(u.phone, phone))) {
    return { ok: false, error: "Ese celular ya está registrado. Inicia sesión con tu PIN." };
  }

  const created = await supabaseRest<DbUserRow[]>("users", {
    method: "POST",
    prefer: "return=representation",
    body: {
      id,
      role: "merchant",
      name: ownerName,
      slug,
      store_name: storeName,
      zone_id: zoneId,
      address,
      phone,
      password_pin: pin,
      is_open: true,
      profile_completed: Boolean(address),
    },
  });
  if (created && created[0]) {
    return { ok: true, merchant: mapDbRowToUser(created[0], true, 0) };
  }

  const memRec: StoredUserRecord = {
    id,
    role: "merchant",
    name: ownerName,
    slug,
    storeName,
    storeDescription: "",
    zoneId,
    address,
    schedule: "Lun-Dom 08:00-19:00",
    phone,
    passwordPin: pin,
    hasPin: true,
    isLoggedIn: true,
    isOpen: true,
    digitalKitPaid: false,
    digitalKitAmountBs: 0,
    isCertifiedCasera: false,
    completedOrdersCount: 0,
    createdAt: new Date().toISOString(),
  };
  store.users.push(memRec);
  return { ok: true, merchant: stripPin(memRec, true, 0) };
}

export async function loginByRolePhonePin(
  role: "merchant" | "rider",
  rawPhone: string,
  rawPin: string
): Promise<{ ok: boolean; user?: User; error?: string }> {
  const phone = normalizeBolivianPhone(rawPhone);
  if (!phone) return { ok: false, error: "Ingresa tu celular boliviano de 8 dígitos." };
  const pin = rawPin.replace(/\D/g, "").slice(0, 4);
  if (pin.length !== 4) return { ok: false, error: "Ingresa tu PIN de 4 dígitos." };

  const rows = await supabaseRest<DbUserRow[]>("users", {
    query: `select=*&role=eq.${role}&phone=eq.${encodeURIComponent(phone)}&limit=1`,
  });
  if (rows && rows.length > 0) {
    if (rows[0].is_blocked) {
      return { ok: false, error: "Esta cuenta fue suspendida por administración." };
    }
    if (rows[0].password_pin && rows[0].password_pin !== pin) {
      return { ok: false, error: "PIN de 4 dígitos incorrecto." };
    }
    return { ok: true, user: mapDbRowToUser(rows[0], true, 0) };
  }

  const mem = getMemoryStore().users.find(
    (u) => u.role === role && areSameBolivianPhone(u.phone, phone)
  );
  if (!mem) return { ok: false, error: "No encontramos una cuenta con ese celular." };
  if (mem.isBlocked) {
    return { ok: false, error: "Esta cuenta fue suspendida por administración." };
  }
  if (mem.passwordPin !== pin) return { ok: false, error: "PIN de 4 dígitos incorrecto." };
  return { ok: true, user: stripPin(mem, true, 0) };
}

export async function updateMerchantSettings(
  merchantId: string,
  patch: {
    storeName?: string;
    storeDescription?: string;
    zoneId?: string;
    address?: string;
    schedule?: string;
    avatarUrl?: string;
    personalQrUrl?: string;
    isOpen?: boolean;
    digitalKitPaid?: boolean;
    digitalKitAmountBs?: number;
  }
): Promise<{ ok: boolean; merchant?: User; error?: string }> {
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.storeName?.trim()) payload.store_name = patch.storeName.trim();
  if (patch.storeDescription !== undefined) payload.store_description = patch.storeDescription.trim();
  if (patch.zoneId) payload.zone_id = patch.zoneId;
  if (patch.address !== undefined) payload.address = patch.address.trim();
  if (patch.schedule !== undefined) payload.schedule = patch.schedule.trim();
  if (patch.avatarUrl !== undefined) payload.avatar_url = patch.avatarUrl;
  if (patch.personalQrUrl !== undefined) payload.personal_qr_url = patch.personalQrUrl;
  if (typeof patch.isOpen === "boolean") payload.is_open = patch.isOpen;
  if (typeof patch.digitalKitPaid === "boolean") {
    payload.digital_kit_paid = patch.digitalKitPaid;
    payload.digital_kit_amount_bs = patch.digitalKitPaid
      ? Math.max(30, Math.min(50, Math.round(Number(patch.digitalKitAmountBs || 40))))
      : 0;
    payload.digital_kit_paid_at = patch.digitalKitPaid ? new Date().toISOString() : null;
  }

  const updated = await supabaseRest<DbUserRow[]>("users", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(merchantId)}`,
    prefer: "return=representation",
    body: payload,
  });
  if (updated && updated[0]) {
    return { ok: true, merchant: mapDbRowToUser(updated[0], true, 0) };
  }

  const store = getMemoryStore();
  const mem = store.users.find((u) => u.id === merchantId);
  if (!mem) return { ok: false, error: "Puesto no encontrado." };
  if (patch.storeName?.trim()) mem.storeName = patch.storeName.trim();
  if (patch.storeDescription !== undefined) mem.storeDescription = patch.storeDescription.trim();
  if (patch.zoneId) mem.zoneId = patch.zoneId;
  if (patch.address !== undefined) mem.address = patch.address.trim();
  if (patch.schedule !== undefined) mem.schedule = patch.schedule.trim();
  if (patch.avatarUrl !== undefined) mem.avatarUrl = patch.avatarUrl;
  if (patch.personalQrUrl !== undefined) mem.personalQrUrl = patch.personalQrUrl;
  if (typeof patch.isOpen === "boolean") mem.isOpen = patch.isOpen;
  if (typeof patch.digitalKitPaid === "boolean") {
    mem.digitalKitPaid = patch.digitalKitPaid;
    mem.digitalKitAmountBs = patch.digitalKitPaid
      ? Math.max(30, Math.min(50, Math.round(Number(patch.digitalKitAmountBs || 40))))
      : 0;
    mem.digitalKitPaidAt = patch.digitalKitPaid ? new Date().toISOString() : null;
  }

  for (const prod of store.products) {
    if (prod.sellerId === merchantId) {
      prod.sellerName = mem.storeName || mem.name;
      prod.sellerIsOpen = mem.isOpen ?? true;
      prod.sellerZoneId = mem.zoneId ?? DEFAULT_EL_ALTO_ZONE_ID;
      prod.sellerAddress = mem.address ?? "";
      prod.sellerSchedule = mem.schedule ?? "";
      prod.sellerAvatarUrl = mem.avatarUrl ?? "";
      prod.sellerPersonalQrUrl = mem.personalQrUrl ?? "";
    }
  }
  return { ok: true, merchant: stripPin(mem, true, 0) };
}

export async function registerOrUpdateRider(input: {
  name: string;
  phone: string;
  pin: string;
  zoneId?: string;
  address?: string;
  ciNumber: string;
  vehicleType: RiderVehicleType;
}): Promise<{ ok: boolean; rider?: User; error?: string }> {
  const phone = normalizeBolivianPhone(input.phone);
  if (!phone) return { ok: false, error: "Ingresa un celular boliviano de 8 dígitos." };
  const pin = input.pin.replace(/\D/g, "").slice(0, 4);
  if (pin.length !== 4) return { ok: false, error: "Elige un PIN de 4 dígitos." };
  if (!input.name.trim() || !input.ciNumber.trim()) {
    return { ok: false, error: "Completa tu nombre y número de CI." };
  }

  const id = `rid-${Date.now()}`;
  const zoneId = input.zoneId || DEFAULT_EL_ALTO_ZONE_ID;
  const created = await supabaseRest<DbUserRow[]>("users", {
    method: "POST",
    prefer: "return=representation",
    body: {
      id,
      role: "rider",
      name: input.name.trim(),
      phone,
      password_pin: pin,
      zone_id: zoneId,
      address: (input.address || "").trim(),
      ci_number: input.ciNumber.trim(),
      vehicle_type: input.vehicleType,
      rider_verified: true,
      profile_completed: true,
    },
  });
  if (created && created[0]) {
    return { ok: true, rider: mapDbRowToUser(created[0], true, 0) };
  }

  const store = getMemoryStore();
  const memRec: StoredUserRecord = {
    id,
    role: "rider",
    name: input.name.trim(),
    phone,
    passwordPin: pin,
    zoneId,
    address: (input.address || "").trim(),
    ciNumber: input.ciNumber.trim(),
    vehicleType: input.vehicleType,
    riderVerified: true,
    profileCompleted: true,
    isLoggedIn: true,
    hasPin: true,
    completedOrdersCount: 0,
    createdAt: new Date().toISOString(),
  };
  store.users.push(memRec);
  return { ok: true, rider: stripPin(memRec, true, 0) };
}
