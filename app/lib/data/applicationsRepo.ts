import { VISIT_SLOTS } from "@/app/lib/featureFlags";
import { areSameBolivianPhone, normalizeBolivianPhone } from "@/app/lib/phone";
import { EcoDohmiSession } from "@/app/lib/session";
import {
  PartnerApplication,
  PartnerApplicationRole,
  PartnerApplicationStatus,
  RiderVehicleType,
} from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";

interface DbPartnerApplicationRow {
  id: string;
  user_id?: string | null;
  application_role: PartnerApplicationRole;
  full_name: string;
  phone: string;
  ci_number: string;
  zone_id: string;
  vehicle_type?: RiderVehicleType | null;
  visit_date: string;
  visit_slot: string;
  bonus_scheme_summary: string;
  status: PartnerApplicationStatus;
  created_at: string;
}

function mapAppRow(row: DbPartnerApplicationRow): PartnerApplication {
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

export function getBonusSchemeSummary(role: PartnerApplicationRole): string {
  return role === "padrino"
    ? "Bonificación diferenciada en Bs por activación y acompañamiento de puestos en El Alto, detallada en tu visita de inducción."
    : "Tarifa de envío en Bs cobrada directo a la Casera al recoger (movilidad sin emisiones), detallada en tu visita de inducción.";
}

export async function listApplicationsForSession(
  session: EcoDohmiSession,
  role?: PartnerApplicationRole
): Promise<PartnerApplication[]> {
  if (!session.buyerId && !session.riderId) return [];

  const targetUserId = session.buyerId || session.riderId;
  const roleFilter = role ? `&application_role=eq.${role}` : "";
  const dbRows = await supabaseRest<DbPartnerApplicationRow[]>(
    "partner_applications",
    {
      query: `select=*&user_id=eq.${encodeURIComponent(String(targetUserId))}${roleFilter}&order=created_at.desc`,
    }
  );

  if (dbRows) return dbRows.map(mapAppRow);

  return getMemoryStore().partnerApplications.filter(
    (app) =>
      app.userId === targetUserId && (!role || app.applicationRole === role)
  );
}

export async function createPartnerApplication(input: {
  userId?: string | null;
  applicationRole: PartnerApplicationRole;
  fullName: string;
  phone: string;
  ciNumber: string;
  zoneId: string;
  vehicleType?: RiderVehicleType | null;
  visitDate: string;
  visitSlot: string;
}): Promise<{ ok: boolean; application?: PartnerApplication; error?: string }> {
  const fullName = input.fullName.trim();
  const ciNumber = input.ciNumber.trim();
  const phone = normalizeBolivianPhone(input.phone);
  const visitDate = input.visitDate.trim();
  const visitSlot = input.visitSlot.trim();

  if (!fullName) return { ok: false, error: "Escribe tu nombre completo." };
  if (!ciNumber || ciNumber.length < 4) {
    return { ok: false, error: "Ingresa tu número de CI." };
  }
  if (!phone) {
    return { ok: false, error: "Ingresa un WhatsApp válido de 8 dígitos." };
  }
  if (!visitDate) {
    return { ok: false, error: "Elige una fecha para tu visita de inducción." };
  }
  if (!VISIT_SLOTS.includes(visitSlot as (typeof VISIT_SLOTS)[number])) {
    return { ok: false, error: "Elige un horario válido para tu visita." };
  }

  const id = `app-${input.applicationRole}-${Date.now()}`;
  const now = new Date().toISOString();
  const bonusSchemeSummary = getBonusSchemeSummary(input.applicationRole);
  const vehicle =
    input.applicationRole === "rider"
      ? input.vehicleType || "bicicleta"
      : null;

  const inserted = await supabaseRest<DbPartnerApplicationRow[]>(
    "partner_applications",
    {
      method: "POST",
      prefer: "return=representation",
      body: {
        id,
        user_id: input.userId ?? null,
        application_role: input.applicationRole,
        full_name: fullName,
        phone,
        ci_number: ciNumber,
        zone_id: input.zoneId,
        vehicle_type: vehicle,
        visit_date: visitDate,
        visit_slot: visitSlot,
        bonus_scheme_summary: bonusSchemeSummary,
        status: "pending_visit",
      },
    }
  );
  if (inserted && inserted[0]) {
    return { ok: true, application: mapAppRow(inserted[0]) };
  }

  const store = getMemoryStore();
  const duplicate = store.partnerApplications.find(
    (a) =>
      a.applicationRole === input.applicationRole &&
      areSameBolivianPhone(a.phone, phone) &&
      a.status === "pending_visit"
  );
  if (duplicate) {
    duplicate.visitDate = visitDate;
    duplicate.visitSlot = visitSlot;
    duplicate.zoneId = input.zoneId;
    return { ok: true, application: duplicate };
  }

  const record: PartnerApplication = {
    id,
    userId: input.userId ?? null,
    applicationRole: input.applicationRole,
    fullName,
    phone,
    ciNumber,
    zoneId: input.zoneId,
    vehicleType: vehicle,
    visitDate,
    visitSlot,
    bonusSchemeSummary,
    status: "pending_visit",
    createdAt: now,
  };
  store.partnerApplications.unshift(record);
  return { ok: true, application: record };
}
