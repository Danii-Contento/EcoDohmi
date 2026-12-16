import { NextRequest, NextResponse } from "next/server";
import {
  getStoredObject,
  isPrivateBucket,
  isValidBucket,
  uploadImageToStorage,
} from "@/app/lib/data/supabaseRest";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { applyNoStoreHeaders, readSession } from "@/app/lib/session";

const MAX_PUBLIC_IMAGE_BYTES = 55 * 1024; // Margen ligero sobre 40 KB WebP
const MAX_PRIVATE_DOC_BYTES = 180 * 1024;
const DATA_IMAGE_REGEX =
  /^data:image\/[a-zA-Z0-9.+-]+;base64,([A-Za-z0-9+/=\s]+)$/;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bucket = searchParams.get("bucket") || "";
    const objectPath = (searchParams.get("path") || "").trim().replace(/^\/+/, "");

    if (!isValidBucket(bucket) || !objectPath || objectPath.includes("..")) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Ruta de imagen inválida." }, { status: 400 })
      );
    }

    if (isPrivateBucket(bucket)) {
      const session = readSession(request);
      if (!session.riderId || !objectPath.startsWith(session.riderId)) {
        return applyNoStoreHeaders(
          NextResponse.json({ error: "Acceso restringido." }, { status: 403 })
        );
      }
    }

    const stored = await getStoredObject(bucket, objectPath);
    if (!stored) {
      return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(stored.buffer), {
      status: 200,
      headers: {
        "Content-Type": stored.contentType,
        "Cache-Control": isPrivateBucket(bucket)
          ? "no-store, private"
          : "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    const body = await request.json();
    const bucket = String(body.bucket || "");
    const dataUrl = String(body.dataUrl || "");

    if (!isValidBucket(bucket)) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Destino de imagen no válido." }, { status: 400 })
      );
    }

    if (bucket !== "rider-verifications" && !session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json(
          { error: "Inicia sesión como Casera para subir imágenes." },
          { status: 401 }
        )
      );
    }

    const match = dataUrl.trim().match(DATA_IMAGE_REGEX);
    if (!match) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Selecciona una imagen válida." }, { status: 400 })
      );
    }

    const approxBytes = Math.floor((match[1].replace(/\s+/g, "").length * 3) / 4);
    const limit = isPrivateBucket(bucket)
      ? MAX_PRIVATE_DOC_BYTES
      : MAX_PUBLIC_IMAGE_BYTES;
    if (approxBytes > limit) {
      return applyNoStoreHeaders(
        NextResponse.json(
          {
            error:
              "La imagen sigue pesada para Modo Megas 3G. Intenta elegirla nuevamente.",
          },
          { status: 400 }
        )
      );
    }

    const ownerId =
      bucket === "rider-verifications"
        ? session.riderId || "rider"
        : session.merchantId || "casera";
    const result = await uploadImageToStorage(bucket, dataUrl, ownerId);

    return applyNoStoreHeaders(
      NextResponse.json(
        {
          ok: true,
          bucket,
          path: result.path,
          publicUrl: result.publicUrl,
        },
        { status: 201 }
      )
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 400 })
    );
  }
}
