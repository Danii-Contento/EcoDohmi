import { FulfillmentType } from "@/app/types/ecodohmi";
import { getZoneName } from "./zonesElAlto";

export const BOLIVIA_COUNTRY_CODE = "+591";
export const BOLIVIAN_LOCAL_PHONE_REGEX = /^\d{8}$/;

export function extractBolivianLocalDigits(raw?: string | null): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00591") && digits.length >= 13) {
    return digits.slice(5);
  }
  if (digits.startsWith("591") && digits.length === 11) {
    return digits.slice(3);
  }
  if (digits.startsWith("0") && digits.length === 9) {
    return digits.slice(1);
  }
  return digits;
}

export function normalizeBolivianPhone(raw?: string | null): string | null {
  const local = extractBolivianLocalDigits(raw);
  if (!BOLIVIAN_LOCAL_PHONE_REGEX.test(local)) {
    return null;
  }
  return `${BOLIVIA_COUNTRY_CODE}${local}`;
}

export function isValidBolivianPhone(raw?: string | null): boolean {
  return normalizeBolivianPhone(raw) !== null;
}

export function areSameBolivianPhone(
  a?: string | null,
  b?: string | null
): boolean {
  const normA = normalizeBolivianPhone(a);
  const normB = normalizeBolivianPhone(b);
  if (normA && normB) return normA === normB;
  const cleanA = String(a || "").replace(/\s+/g, "").trim();
  const cleanB = String(b || "").replace(/\s+/g, "").trim();
  return Boolean(cleanA && cleanB && cleanA === cleanB);
}

export function sanitizeLocalPhoneInput(raw: string): string {
  return extractBolivianLocalDigits(raw).slice(0, 8);
}

export function formatBolivianPhoneDisplay(raw?: string | null): string {
  const normalized = normalizeBolivianPhone(raw);
  if (!normalized) return String(raw || "").trim();
  const local = normalized.slice(BOLIVIA_COUNTRY_CODE.length);
  return `${BOLIVIA_COUNTRY_CODE} ${local.slice(0, 4)} ${local.slice(4)}`;
}

export function toWhatsAppDigits(raw?: string | null): string {
  const normalized = normalizeBolivianPhone(raw);
  return normalized ? normalized.slice(1) : "";
}

export function getEcoDohmiWhatsAppDigits(): string {
  const configured = process.env.NEXT_PUBLIC_ECODOHMI_WHATSAPP || "";
  const digits = toWhatsAppDigits(configured);
  return digits || "59170000000";
}

export interface WhatsAppCheckoutParams {
  orderCode: string;
  orderType: "store_order" | "mandado_libre";
  productName: string;
  quantity?: number;
  productSubtotalBs: number;
  deliveryFeeBs: number;
  solidarityExtraBs?: number;
  isSolidarityMeal?: boolean;
  referenceCapBs?: number;
  fulfillmentType: FulfillmentType;
  paymentMethod?: "cash_direct" | "casera_qr_direct";
  sellerName?: string;
  originZoneId?: string | null;
  destinationZoneId?: string | null;
  pickupAddress?: string;
  deliveryAddress?: string;
  buyerName?: string;
  buyerPhone?: string | null;
  specialNotes?: string;
  securityPin?: string;
}

/**
 * Construye el enlace `wa.me` prellenado con modalidad (ENVÍO SIN EMISIONES o RECOGER EN TIENDA),
 * detalle de productos, Total único al QR de la Casera, PIN y nota de pago al Eco-Rider.
 */
export function buildWhatsAppCheckoutUrl(
  params: WhatsAppCheckoutParams
): string {
  const qty = Math.max(1, Math.round(Number(params.quantity ?? 1)));
  const productBs = Math.max(0, Math.round(Number(params.productSubtotalBs ?? 0)));
  const solidarityExtraBs = Math.max(
    0,
    Math.round(Number(params.solidarityExtraBs ?? 0))
  );
  const feeBs =
    params.fulfillmentType === "pickup"
      ? 0
      : Math.max(0, Math.round(Number(params.deliveryFeeBs ?? 0)));
  const totalQrBs = productBs + feeBs + solidarityExtraBs;
  const originName = getZoneName(params.originZoneId);
  const destName = getZoneName(params.destinationZoneId);

  const lines: string[] =
    params.orderType === "mandado_libre"
      ? [
          "Hola EcoDohmi, solicito un *Mandado Libre* (movilidad sin emisiones):",
          `Código: ${params.orderCode}`,
          "Modalidad: ENVÍO SIN EMISIONES",
          `Qué llevar: ${params.productName}`,
          `Ruta: ${originName} -> ${destName}`,
          `Envío sin emisiones: Bs ${feeBs}`,
          ...(params.referenceCapBs && params.referenceCapBs > 0
            ? [`Tope referencial: Bs ${Math.round(params.referenceCapBs)}`]
            : []),
        ]
      : params.fulfillmentType === "pickup"
      ? [
          params.isSolidarityMeal
            ? "Hola EcoDohmi, acabo de invitar un *Plato Solidario*:"
            : "Hola EcoDohmi, acabo de confirmar mi pedido:",
          `Código: ${params.orderCode}`,
          "Modalidad: RECOGER EN PUESTO",
          `Casera: ${params.sellerName || "Puesto barrial"} (${originName})`,
          `Productos: ${qty > 1 && !params.productName.includes("x ") ? `${qty}x ` : ""}${params.productName} (Bs ${productBs})`,
          "Recoger en puesto: Bs 0",
          ...(solidarityExtraBs > 0
            ? [`Extra solidario para más platos hoy: Bs ${solidarityExtraBs}`]
            : []),
          `Total único a pagar al QR de la Casera: Bs ${totalQrBs}`,
        ]
      : [
          "Hola EcoDohmi, acabo de confirmar mi pedido:",
          `Código: ${params.orderCode}`,
          "Modalidad: ENVÍO SIN EMISIONES",
          `Casera: ${params.sellerName || "Puesto barrial"}`,
          `Productos: ${qty > 1 ? `${qty}x ` : ""}${params.productName} (Bs ${productBs})`,
          `Envío sin emisiones (${originName} -> ${destName}): Bs ${feeBs}`,
          ...(solidarityExtraBs > 0
            ? [`Extra solidario para más platos hoy: Bs ${solidarityExtraBs}`]
            : []),
          `Total único a pagar al QR de la Casera: Bs ${totalQrBs}`,
          `Nota Casera: Al recoger el pedido, entregar Bs ${feeBs} al Eco-Rider.`,
        ];

  if (params.pickupAddress?.trim() && params.fulfillmentType === "pickup") {
    lines.push(`Puesto de recojo: ${params.pickupAddress.trim()}`);
  }
  if (params.pickupAddress?.trim() && params.orderType === "mandado_libre") {
    lines.push(`Recojo: ${params.pickupAddress.trim()}`);
  }
  if (params.deliveryAddress?.trim() && params.fulfillmentType === "delivery") {
    lines.push(`Referencia entrega: ${params.deliveryAddress.trim()}`);
  }
  if (params.buyerName?.trim()) {
    const phoneLabel = params.buyerPhone
      ? ` (${formatBolivianPhoneDisplay(params.buyerPhone)})`
      : "";
    lines.push(`Vecino: ${params.buyerName.trim()}${phoneLabel}`);
  }
  if (params.specialNotes?.trim()) {
    lines.push(`Nota: ${params.specialNotes.trim()}`);
  }
  if (params.securityPin) {
    lines.push(
      params.fulfillmentType === "pickup"
        ? `PIN de retiro en tienda: ${params.securityPin}`
        : `PIN de seguridad de entrega: ${params.securityPin}`
    );
  }

  const targetDigits = getEcoDohmiWhatsAppDigits();
  return `https://wa.me/${targetDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * Genera el enlace `wa.me` para que la Casera comparta su tienda digital en chats y Estados.
 */
export function buildWhatsAppShareStoreUrl(params: {
  storeName: string;
  slug: string;
  zoneName?: string;
  originUrl?: string;
}): string {
  const base =
    (params.originUrl || process.env.NEXT_PUBLIC_APP_URL || "https://ecodohmi.vercel.app").replace(
      /\/+$/,
      ""
    );
  const storeUrl = `${base}/marketplace?casera=${encodeURIComponent(params.slug)}`;
  const zoneNote = params.zoneName ? ` en ${params.zoneName}` : " en El Alto";
  const message = [
    `Hola vecino/a, ya tengo mi tienda digital de *${params.storeName}*${zoneNote} en EcoDohmi.`,
    "Mira mis productos con el precio exacto de mi puesto (0% comisión) para recoger sin fila o pedir con envío sin emisiones:",
    storeUrl,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
