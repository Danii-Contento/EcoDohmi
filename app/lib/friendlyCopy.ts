import { FulfillmentType, OrderStatus } from "@/app/types/ecodohmi";

/**
 * Textos cálidos y claros en español boliviano cotidiano para EcoDohmi (El Alto).
 */
export const ECODOHMI_COPY = {
  zeroCommission: "0% comisión — Precio real",
  directPaymentNote:
    "Haces un solo pago QR directamente a tu Casera. EcoDohmi no retiene ni custodia dinero.",
  singleQrDeliveryNote:
    "Haces un solo pago QR a tu casera. Ella entrega el monto del envío al Eco-Rider cuando recoge tu pedido.",
  pickupFree: "Recoger en puesto (Gratis — Bs 0)",
  pickupSoonDeliveryNote: "Envío a domicilio: próximamente",
  solidarityNote:
    "El 100% del Plato Solidario y del extra solidario va directo al QR de la Casera.",
  emissionFreeMobility: "movilidad sin emisiones (motos eléctricas y bicicletas)",
  deliveryLabel: "Envío sin emisiones (Moto eléctrica / Bici)",
  deliveryRange: "Envío sin emisiones en El Alto (Bs 9–12)",
  loyaltyPointsRule:
    "Puntos Dohmi: contador simple de entregas completadas (cerrado, sin valor en Bs y no transferible).",
  defaultError: "Hubo un corte breve de señal, casero. Intenta de nuevo en un ratito.",
  certifiedBadge: "Casera Digital Certificada",
} as const;

export function formatBs(amount?: number | string | null): string {
  const numeric = Math.round(Number(amount ?? 0));
  return `Bs ${Number.isFinite(numeric) ? numeric : 0}`;
}

export function formatOrderCode(rawId?: string | null): string {
  if (!rawId) return "#DOH-0000";
  const clean = String(rawId).trim();
  if (clean.toUpperCase().startsWith("#DOH-")) return clean.toUpperCase();
  if (clean.toUpperCase().startsWith("DOH-")) return `#${clean.toUpperCase()}`;
  const digits = clean.match(/(\d{3,})$/)?.[1];
  if (digits) {
    return `#DOH-${digits.slice(-4).padStart(4, "0")}`;
  }
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 9000;
  }
  return `#DOH-${String(1000 + Math.abs(hash))}`;
}

export interface OrderStatusCopy {
  label: string;
  shortLabel: string;
  isDelivered: boolean;
}

export function getOrderStatusCopy(
  status?: OrderStatus | string | null,
  fulfillmentType?: FulfillmentType | string | null
): OrderStatusCopy {
  const norm = String(status || "pending_pickup").toLowerCase();
  const isPickup = fulfillmentType === "pickup";

  if (norm === "delivered") {
    return {
      label: isPickup ? "Recogido en tienda" : "Entregado con PIN",
      shortLabel: isPickup ? "Recogido" : "Entregado",
      isDelivered: true,
    };
  }
  if (norm === "in_transit") {
    return {
      label: "En camino (Eco-Rider sin emisiones)",
      shortLabel: "En camino",
      isDelivered: false,
    };
  }
  if (norm === "cancelled") {
    return {
      label: "Cancelado",
      shortLabel: "Cancelado",
      isDelivered: false,
    };
  }
  return {
    label: isPickup ? "Listo para recoger en tienda" : "Preparando pedido",
    shortLabel: isPickup ? "Recoger en tienda" : "Preparando",
    isDelivered: false,
  };
}

const TECHNICAL_REGEX =
  /\b(supabase|postgres|pgrst|postgrest|service_?role|api[_-]?key|syntaxerror|typeerror|json\.parse)\b/i;

const NETWORK_REGEX =
  /failed to fetch|fetch failed|load failed|networkerror|econnrefused|etimedout|abort|timeout|502|503|504/i;

export function sanitizeUserError(rawError: unknown): string {
  const raw =
    typeof rawError === "string"
      ? rawError.trim()
      : rawError instanceof Error
      ? rawError.message.trim()
      : rawError &&
        typeof rawError === "object" &&
        typeof (rawError as { error?: unknown }).error === "string"
      ? String((rawError as { error: string }).error).trim()
      : "";

  if (!raw || NETWORK_REGEX.test(raw) || TECHNICAL_REGEX.test(raw)) {
    return ECODOHMI_COPY.defaultError;
  }

  const lower = raw.toLowerCase();
  if (lower.includes("pickup_pin") || lower.includes("pin de retiro")) {
    return "El PIN de retiro de 4 dígitos no coincide. Verifica e intenta otra vez.";
  }
  if (lower.includes("delivery_pin") || lower.includes("pin de entrega")) {
    return "El PIN de entrega de 4 dígitos no coincide. Pídeselo nuevamente al vecino.";
  }

  return raw.length <= 220 ? raw : ECODOHMI_COPY.defaultError;
}
