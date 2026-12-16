import { ElAltoZone, FulfillmentType } from "@/app/types/ecodohmi";

/**
 * Constante única editable de tarifas de envío sin emisiones (moto eléctrica o bicicleta).
 * Ya incluyen el servicio de plataforma EcoDohmi (cero deudas semanales para la Casera).
 */
export const EMISSION_FREE_DELIVERY_FEES_BS = {
  sameZone: 9,
  contiguousZone: 11,
  interzonal: 12,
  pickup: 0,
} as const;

export const MANDADO_LIBRE_FEES_BS = {
  local: 11,
  interzonal: 12,
} as const;

/**
 * Matriz estática ultraligera de zonas de El Alto, Bolivia (< 5 KB).
 * Calcula tarifas 100% en el navegador sin llamadas API.
 */
export const EL_ALTO_ZONES: ReadonlyArray<ElAltoZone> = [
  {
    id: "ciudad-satelite",
    name: "Ciudad Satélite",
    district: "Distrito 1",
    sector: "centro",
    neighbors: ["plan-405-482", "villa-dolores-ceja", "villa-exaltacion", "el-kenko"],
  },
  {
    id: "plan-405-482",
    name: "Plan 405 / Plan 482",
    district: "Distrito 1",
    sector: "centro",
    neighbors: ["ciudad-satelite", "villa-dolores-ceja", "villa-exaltacion"],
  },
  {
    id: "villa-dolores-ceja",
    name: "Villa Dolores / La Ceja",
    district: "Distrito 1",
    sector: "centro",
    neighbors: ["ciudad-satelite", "plan-405-482", "villa-exaltacion", "16-de-julio", "villa-adela"],
  },
  {
    id: "villa-exaltacion",
    name: "Villa Exaltación",
    district: "Distrito 1",
    sector: "centro",
    neighbors: ["ciudad-satelite", "plan-405-482", "villa-dolores-ceja", "villa-adela", "el-kenko"],
  },
  {
    id: "villa-adela",
    name: "Villa Adela",
    district: "Distrito 3",
    sector: "oeste",
    neighbors: ["villa-dolores-ceja", "villa-exaltacion", "el-kenko", "rio-seco"],
  },
  {
    id: "el-kenko",
    name: "El Kenko",
    district: "Distrito 2",
    sector: "sur",
    neighbors: ["ciudad-satelite", "villa-exaltacion", "villa-adela", "senkata"],
  },
  {
    id: "16-de-julio",
    name: "16 de Julio",
    district: "Distrito 6",
    sector: "norte",
    neighbors: ["villa-dolores-ceja", "alto-lima", "villa-tunari", "rio-seco"],
  },
  {
    id: "alto-lima",
    name: "Alto Lima",
    district: "Distrito 6",
    sector: "norte",
    neighbors: ["16-de-julio", "villa-tunari"],
  },
  {
    id: "villa-tunari",
    name: "Villa Tunari",
    district: "Distrito 4",
    sector: "norte",
    neighbors: ["16-de-julio", "alto-lima", "rio-seco"],
  },
  {
    id: "rio-seco",
    name: "Río Seco",
    district: "Distrito 4",
    sector: "norte",
    neighbors: ["16-de-julio", "villa-tunari", "villa-adela"],
  },
  {
    id: "senkata",
    name: "Senkata",
    district: "Distrito 8",
    sector: "sur",
    neighbors: ["el-kenko", "ventilla"],
  },
  {
    id: "ventilla",
    name: "Ventilla",
    district: "Distrito 8",
    sector: "sur",
    neighbors: ["senkata"],
  },
];

export const DEFAULT_EL_ALTO_ZONE_ID = "ciudad-satelite";

const ZONE_MAP = new Map<string, ElAltoZone>(
  EL_ALTO_ZONES.map((z) => [z.id, z])
);

export function getZoneById(zoneId?: string | null): ElAltoZone | undefined {
  if (!zoneId) return undefined;
  return ZONE_MAP.get(zoneId.trim().toLowerCase());
}

export function getZoneName(zoneId?: string | null): string {
  return getZoneById(zoneId)?.name ?? "El Alto";
}

export interface DeliveryQuote {
  feeBs: number;
  tierLabel: string;
  originName: string;
  destinationName: string;
}

/**
 * Calcula la tarifa de envío sin emisiones en El Alto 100% en el navegador:
 * - Recoger en tienda (`pickup`): Bs 0
 * - Misma zona: Bs 9
 * - Zona contigua: Bs 11
 * - Cruce interzonal: Bs 12
 */
export function calculateElAltoDeliveryFee(
  originZoneId?: string | null,
  destinationZoneId?: string | null,
  fulfillmentType: FulfillmentType = "delivery"
): DeliveryQuote {
  const origin = getZoneById(originZoneId) ?? ZONE_MAP.get(DEFAULT_EL_ALTO_ZONE_ID)!;
  const dest = getZoneById(destinationZoneId) ?? origin;

  if (fulfillmentType === "pickup") {
    return {
      feeBs: EMISSION_FREE_DELIVERY_FEES_BS.pickup,
      tierLabel: "Recoger en tienda",
      originName: origin.name,
      destinationName: origin.name,
    };
  }

  if (origin.id === dest.id) {
    return {
      feeBs: EMISSION_FREE_DELIVERY_FEES_BS.sameZone,
      tierLabel: "Misma zona",
      originName: origin.name,
      destinationName: dest.name,
    };
  }

  const isContiguous =
    origin.neighbors.includes(dest.id) || dest.neighbors.includes(origin.id);
  if (isContiguous) {
    return {
      feeBs: EMISSION_FREE_DELIVERY_FEES_BS.contiguousZone,
      tierLabel: "Zona contigua",
      originName: origin.name,
      destinationName: dest.name,
    };
  }

  return {
    feeBs: EMISSION_FREE_DELIVERY_FEES_BS.interzonal,
    tierLabel: "Cruce interzonal",
    originName: origin.name,
    destinationName: dest.name,
  };
}

/**
 * Tarifa de Mandado Libre sin emisiones en El Alto (Bs 11–12).
 */
export function calculateMandadoLibreFee(
  originZoneId?: string | null,
  destinationZoneId?: string | null
): DeliveryQuote {
  const base = calculateElAltoDeliveryFee(originZoneId, destinationZoneId, "delivery");
  const feeBs =
    base.feeBs >= EMISSION_FREE_DELIVERY_FEES_BS.interzonal
      ? MANDADO_LIBRE_FEES_BS.interzonal
      : MANDADO_LIBRE_FEES_BS.local;
  return {
    ...base,
    feeBs,
    tierLabel: feeBs === MANDADO_LIBRE_FEES_BS.interzonal ? "Mandado interzonal" : "Mandado barrial",
  };
}

export function slugifyStoreName(raw: string, fallbackId?: string): string {
  const clean = String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);

  if (clean) return clean;
  const suffix = String(fallbackId || "casera")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(-6);
  return `puesto-${suffix || "elalto"}`;
}
