import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * No pasar por middleware (ni CPU de sesión) en estáticos ni ficheros públicos.
     * El tráfico de TikTok dispara mucho esto en plan Hobby.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|otf|eot|txt|xml|map|webmanifest|mp4)$).*)",
  ],
};
