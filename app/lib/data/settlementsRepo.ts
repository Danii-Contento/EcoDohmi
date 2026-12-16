import { WeeklySalesSummary } from "@/app/types/ecodohmi";
import { getMemoryStore, getWeekBoundsIso } from "./memorySeed";
import { DbOrderRow, mapOrderRow } from "./orderMappers";
import { supabaseRest } from "./supabaseRest";

/**
 * Calcula el Resumen de Ventas semanal de la Casera (100% suyo, 0% comisión, cero deudas):
 * total vendido en Bs + conteo de pedidos completados con envío y para recoger en tienda.
 */
export async function getMerchantWeeklySalesSummary(
  merchantId: string
): Promise<WeeklySalesSummary> {
  const { weekStart, weekEnd } = getWeekBoundsIso();
  const startIso = `${weekStart}T00:00:00.000Z`;

  const dbRows = await supabaseRest<DbOrderRow[]>("orders", {
    query: `select=*&seller_id=eq.${encodeURIComponent(merchantId)}&status=eq.delivered&created_at=gte.${encodeURIComponent(startIso)}`,
  });

  const completed = dbRows
    ? dbRows.map(mapOrderRow)
    : getMemoryStore().orders.filter(
        (o) =>
          o.sellerId === merchantId &&
          o.status === "delivered" &&
          o.createdAt >= startIso
      );

  let grossSalesBs = 0;
  let completedDeliveryCount = 0;
  let completedPickupCount = 0;

  for (const ord of completed) {
    grossSalesBs += Math.round(Number(ord.productSubtotalBs || 0));
    if (ord.fulfillmentType === "pickup") {
      completedPickupCount += 1;
    } else {
      completedDeliveryCount += 1;
    }
  }

  return {
    weekStart,
    weekEnd,
    grossSalesBs,
    completedDeliveryCount,
    completedPickupCount,
    totalCompletedCount: completedDeliveryCount + completedPickupCount,
  };
}
