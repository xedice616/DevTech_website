import createMiddleware from "next-intl/middleware";
import { type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { gateStudentRoutes, updateSession } from "./lib/supabase/middleware";

/**
 * Next.js 16 "proxy" (formerly middleware).
 * - /admin/*  → Supabase session refresh + admin-allowlist gate (no locale prefix).
 * - everything else → next-intl locale routing, then a Supabase session refresh so the student
 *   session cookie stays fresh and /<locale>/profil and the auth pages are gated.
 */
const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return updateSession(request);
  }
  const response = intlMiddleware(request);
  return gateStudentRoutes(request, response);
}

export const config = {
  // Everything except API routes, the health probe, Next internals and files with an extension (images, favicon…).
  matcher: "/((?!api|healthz|_next|_vercel|.*\\..*).*)",
};
