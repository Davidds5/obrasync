import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("obrasync_session")?.value;

  // 1. Proteger rotas autenticadas do dashboard e admin
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    if (!sessionCookie) {
      const loginUrl = new URL("/", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Se já estiver autenticado e tentar acessar a landing page/login (/), redireciona pro dashboard
  if (pathname === "/" && sessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Intercepta rotas do painel, admin e landing, ignorando arquivos estáticos e APIs públicas
     */
    "/((?!api|_next/static|_next/image|favicon.ico|acompanhar).*)$",
  ],
};
