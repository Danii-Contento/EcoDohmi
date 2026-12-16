import {
  SOLIDARITY_EXTRA_MEAL_BASE_BS,
  SOLIDARITY_GOAL_MEALS,
} from "@/app/lib/featureFlags";
import { SolidarityStats } from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import { DbOrderRow, mapOrderRow } from "./orderMappers";
import { supabaseRest } from "./supabaseRest";

export async function getSolidarityStats(): Promise<SolidarityStats> {
  const dbRows = await supabaseRest<DbOrderRow[]>("orders", {
    query: "select=id,quantity,status,is_solidarity_meal,solidarity_extra_bs&status=neq.cancelled",
  });

  const orders = dbRows
    ? dbRows.map(mapOrderRow)
    : getMemoryStore().orders.filter((o) => o.status !== "cancelled");

  let solidarityMealOrdersCount = 0;
  let totalExtraSupportBs = 0;

  for (const ord of orders) {
    if (ord.isSolidarityMeal) {
      solidarityMealOrdersCount += Math.max(1, Math.round(Number(ord.quantity || 1)));
    }
    if (ord.solidarityExtraBs && ord.solidarityExtraBs > 0) {
      totalExtraSupportBs += Number(ord.solidarityExtraBs);
    }
  }

  const roundedExtraBs = Math.round(totalExtraSupportBs);
  const extraFundedMealsCount = Math.floor(
    roundedExtraBs / SOLIDARITY_EXTRA_MEAL_BASE_BS
  );

  return {
    totalMeals: solidarityMealOrdersCount + extraFundedMealsCount,
    solidarityMealOrdersCount,
    extraFundedMealsCount,
    totalExtraSupportBs: roundedExtraBs,
    goalMeals: SOLIDARITY_GOAL_MEALS,
  };
}
