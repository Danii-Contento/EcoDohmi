import { NextRequest, NextResponse } from "next/server";
import {
  createPartnerApplication,
  listApplicationsForSession,
} from "@/app/lib/data/applicationsRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { applyNoStoreHeaders, readSession } from "@/app/lib/session";
import { DEFAULT_EL_ALTO_ZONE_ID } from "@/app/lib/zonesElAlto";
import { PartnerApplicationRole, RiderVehicleType } from "@/app/types/ecodohmi";

export async function GET(request: NextRequest) {
  try {
    const session = readSession(request);
    const roleParam = request.nextUrl.searchParams.get("role");
    const role: PartnerApplicationRole | undefined =
      roleParam === "padrino" || roleParam === "rider" ? roleParam : undefined;
    const applications = await listApplicationsForSession(session, role);
    return applyNoStoreHeaders(NextResponse.json({ applications }));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err), applications: [] }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    const body = await request.json();
    const role: PartnerApplicationRole =
      body.applicationRole === "rider" ? "rider" : "padrino";

    if (role === "padrino" && !session.buyerId) {
      return applyNoStoreHeaders(
        NextResponse.json(
          { error: "Crea tu cuenta de vecino primero para postularte como Padrino de Caseras." },
          { status: 401 }
        )
      );
    }

    const vehicleType: RiderVehicleType | null =
      role === "rider"
        ? body.vehicleType === "moto_electrica"
          ? "moto_electrica"
          : body.vehicleType === "pie"
          ? "pie"
          : "bicicleta"
        : null;

    const result = await createPartnerApplication({
      userId: session.buyerId ?? session.riderId ?? null,
      applicationRole: role,
      fullName: String(body.fullName || ""),
      phone: String(body.phone || ""),
      ciNumber: String(body.ciNumber || ""),
      zoneId: String(body.zoneId || DEFAULT_EL_ALTO_ZONE_ID),
      vehicleType,
      visitDate: String(body.visitDate || ""),
      visitSlot: String(body.visitSlot || ""),
    });

    if (!result.ok || !result.application) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
      );
    }

    return applyNoStoreHeaders(
      NextResponse.json({ application: result.application }, { status: 201 })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
