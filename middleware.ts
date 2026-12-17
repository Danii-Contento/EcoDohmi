import { NextRequest, NextResponse } from "next/server";

const RESERVED_SUBDOMAINS = new Set(["www", "app", "api"]);

/**
 * Redirección transparente de subdominios de Casera (<slug>.<dominio>) hacia /puesto/<slug>.
 * Activo automáticamente cuando se configura NEXT_PUBLIC_ROOT_DOMAIN en Vercel.
 */
export function middleware(request: NextRequest) {
  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "")
    .trim()
    .toLowerCase();
  if (!rootDomain) {
    return NextResponse.next();
  }

  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  if (
    !host ||
    host === rootDomain ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".vercel.app") ||
    !host.endsWith(`.${rootDomain}`)
  ) {
    return NextResponse.next();
  }

  const subdomain = host.slice(0, -`.${rootDomain}`.length);
  if (
    !subdomain ||
    RESERVED_SUBDOMAINS.has(subdomain) ||
    !/^[a-z0-9-]+$/.test(subdomain)
  ) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/puesto") ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname =
    pathname === "/" ? `/puesto/${subdomain}` : `/puesto/${subdomain}${pathname}`;
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
