import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseKey, getSupabaseUrl } from "./env";

const PROTECTED_PREFIXES = [
  "/publicar",
  "/rutas/nueva",
  "/ciudad/nueva",
  "/bultos/nuevo",
  "/cuenta",
  "/aportacion",
  "/pagar-aportacion",
] as const;

function esRutaProtegida(pathname: string): boolean {
  if (pathname === "/suscribir" || pathname.startsWith("/suscribir/")) {
    return true;
  }
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/** Hay cookie de sesión Supabase (anon no gasta getUser en portada/rutas). */
function hayCookieSesion(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      (c) =>
        c.name.startsWith("sb-") &&
        (c.name.includes("auth-token") || c.name.endsWith("auth-token.0"))
    );
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const protegida = esRutaProtegida(pathname);
  const conSesion = hayCookieSesion(request);

  // Tráfico frío (TikTok): portada/rutas sin cookie → no llamar a Supabase.
  // Ahí se iba gran parte de la CPU del plan Hobby.
  if (!protegida && !conSesion) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabaseKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && protegida) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const returnPath =
      request.nextUrl.pathname + (request.nextUrl.search || "");
    url.searchParams.set("redirect", returnPath);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
