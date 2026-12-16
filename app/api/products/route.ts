import { NextRequest, NextResponse } from "next/server";
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "@/app/lib/data/productsRepo";
import { getMerchantBySlug } from "@/app/lib/data/usersRepo";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { applyNoStoreHeaders, readSession } from "@/app/lib/session";
import { ProductCategory } from "@/app/types/ecodohmi";

const ALLOWED_CATEGORIES: ReadonlyArray<ProductCategory> = [
  "Comida",
  "Panadería",
  "Abarrotes",
  "Frescos",
  "Servicios",
];

function sanitizeCategory(raw?: string): ProductCategory {
  if (raw && (ALLOWED_CATEGORIES as ReadonlyArray<string>).includes(raw)) {
    return raw as ProductCategory;
  }
  return "Comida";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeClosed = searchParams.get("includeClosed") === "true";
    const caseraSlug = (searchParams.get("casera") || "").trim().toLowerCase();

    if (includeClosed) {
      const session = readSession(request);
      if (!session.merchantId) {
        return applyNoStoreHeaders(
          NextResponse.json(
            { error: "Inicia sesión como Casera para ver tu inventario.", products: [] },
            { status: 401 }
          )
        );
      }
      const products = await listProducts({
        includeClosed: true,
        merchantId: session.merchantId,
      });
      return applyNoStoreHeaders(
        NextResponse.json({ products, total: products.length })
      );
    }

    const [products, featuredCasera] = await Promise.all([
      listProducts({
        includeClosed: false,
        caseraSlug: caseraSlug || undefined,
      }),
      caseraSlug ? getMerchantBySlug(caseraSlug) : Promise.resolve(null),
    ]);

    return applyNoStoreHeaders(
      NextResponse.json({
        products,
        total: products.length,
        featuredCasera,
      })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err), products: [] }, { status: 500 })
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json(
          { error: "Inicia sesión como Casera para subir productos." },
          { status: 401 }
        )
      );
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const priceBs = Number(body.priceBs);
    const imageUrl = String(body.imageUrl || "").trim();

    if (!name || !Number.isFinite(priceBs) || priceBs <= 0 || !imageUrl) {
      return applyNoStoreHeaders(
        NextResponse.json(
          { error: "Foto, nombre y precio en Bs mayor a 0 son obligatorios." },
          { status: 400 }
        )
      );
    }

    const result = await createProduct(session.merchantId, {
      name,
      priceBs,
      category: sanitizeCategory(body.category),
      description: String(body.description || ""),
      imageUrl,
    });
    if (!result.ok) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
      );
    }

    const products = await listProducts({
      includeClosed: true,
      merchantId: session.merchantId,
    });
    return applyNoStoreHeaders(
      NextResponse.json({ product: result.product, products }, { status: 201 })
    );
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
      );
    }

    const body = await request.json();
    if (!body.id) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Producto no indicado." }, { status: 400 })
      );
    }

    const result = await updateProduct(session.merchantId, String(body.id), {
      ...(body.name !== undefined ? { name: String(body.name) } : {}),
      ...(body.priceBs !== undefined ? { priceBs: Number(body.priceBs) } : {}),
      ...(body.category !== undefined ? { category: sanitizeCategory(body.category) } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
    });
    if (!result.ok) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
      );
    }

    const products = await listProducts({
      includeClosed: true,
      merchantId: session.merchantId,
    });
    return applyNoStoreHeaders(NextResponse.json({ products }));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = readSession(request);
    if (!session.merchantId) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Inicia sesión como Casera." }, { status: 401 })
      );
    }
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: "Falta el ID del producto." }, { status: 400 })
      );
    }

    const result = await deleteProduct(session.merchantId, id);
    if (!result.ok) {
      return applyNoStoreHeaders(
        NextResponse.json({ error: sanitizeUserError(result.error) }, { status: 400 })
      );
    }

    const products = await listProducts({
      includeClosed: true,
      merchantId: session.merchantId,
    });
    return applyNoStoreHeaders(NextResponse.json({ products }));
  } catch (err) {
    return applyNoStoreHeaders(
      NextResponse.json({ error: sanitizeUserError(err) }, { status: 500 })
    );
  }
}
