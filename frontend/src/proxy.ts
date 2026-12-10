import createMiddleware from "next-intl/middleware";
import { type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

/**
 * Next.js 16 "proxy" (formerly middleware).
 * - /admin/*  → Supabase session refresh + auth gate (no locale prefix).
 * - everything else → next-intl locale routing (`/` → `/az` or `/en`).
 */
const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return updateSession(request);
  }
  return intlMiddleware(request);
}

export const config = {
  // Everything except API routes, the health probe, Next internals and files with an extension (images, favicon…).
  matcher: "/((?!api|healthz|_next|_vercel|.*\\..*).*)",
};
