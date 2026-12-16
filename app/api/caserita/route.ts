import { NextRequest, NextResponse } from "next/server";
import {
  getMerchantAcademyProgress,
  toggleAcademyCapsule,
} from "@/app/lib/data/academyRepo";
import { getMerchantWeeklySalesSummary } from "@/app/lib/data/settlementsRepo";
import { updateMerchantSettings } from "@/app/lib/data/usersRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { applyNoStoreHeaders, readSession } from "@/app/lib/session";
import { AcademyCapsuleId } from "@/app/types/ecodohmi";

const VALID_CAPSULES: ReadonlyArray<AcademyCapsuleId> = [
  "foto-luz-natural",
  "empaque-bici",
  "verificar-qr",
  "estados-whatsapp",
];

export async function GET(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
      );
    }

    const [salesSummary, academy] = await Promise.all([
      getMerchantWeeklySalesSummary(session.merchantId),
      getMerchantAcademyProgress(session.merchantId),
    ]);

    return applyNoStoreHeaders(
      NextResponse.json({
        salesSummary,
        academy,
      })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
      );
    }

    const body = await request.json();
    const { action } = body;

    if (action === "toggle_academy_capsule") {
      const capsuleId = String(body.capsuleId || "") as AcademyCapsuleId;
      if (!VALID_CAPSULES.includes(capsuleId)) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Cápsula no válida." }, { status: 400 })
        );
      }
      const academy = await toggleAcademyCapsule(
        session.merchantId,
        capsuleId,
        Boolean(body.completed)
      );
      return applyNoStoreHeaders(
        NextResponse.json({
          academy,
          message: academy.isCertifiedCasera
            ? "Obtuviste la insignia Casera Digital Certificada."
            : "Progreso guardado en Aprende y Vende Más.",
        })
      );
    }

    if (action === "update_digital_kit") {
      const result = await updateMerchantSettings(session.merchantId, {
        digitalKitPaid: Boolean(body.digitalKitPaid),
        digitalKitAmountBs: Number(body.digitalKitAmountBs || 40),
      });
      if (!result.ok || !result.merchant) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
        );
      }
      return applyNoStoreHeaders(
        NextResponse.json({
          merchant: result.merchant,
          message: result.merchant.digitalKitPaid
            ? "Kit de Alta Digital registrado como cubierto."
            : "Estado de Kit de Alta Digital actualizado.",
        })
      );
    }

    return applyNoStoreHeaders(
      NextResponse.json({ error: "Operación no válida." }, { status: 400 })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
