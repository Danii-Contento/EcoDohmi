import { NextResponse } from "next/server";
import { getSolidarityStats } from "@/app/lib/data/solidarityRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { applyNoStoreHeaders } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getSolidarityStats();
    return applyNoStoreHeaders(NextResponse.json({ stats }));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
