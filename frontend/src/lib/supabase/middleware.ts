import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./types";

/** Attach a cookie-aware Supabase client to a response so refreshed auth tokens are written back. */
function bindSupabase(request: NextRequest, response: NextResponse) {
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        },
      },
    },
  );
  return supabase;
}

/**
 * /admin gate — refreshes the Supabase session and requires an `admin_users` allowlist row (mentors).
 * A plain logged-in student is NOT an admin: public sign-up means a session alone no longer grants access.
 * Unauthenticated or non-admin visitors go to /admin/login; an admin already on the login page goes to the panel.
 */
export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const supabase = bindSupabase(request, response);

  // IMPORTANT: getUser() (not getSession()) revalidates the token with the Auth server.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let admin = false;
  if (user) {
    const { data } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    admin = data != null;
  }

  const path = request.nextUrl.pathname;
  const isLoginPage = path === "/admin/login";

  if (!admin && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (admin && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

const LOCALES = ["az", "en"] as const;

/**
 * Student-area gate, layered on top of the next-intl response so the auth cookie is refreshed on every
 * localized request. `/<locale>/profil*` requires a session (else → /<locale>/giris); the auth pages
 * (/giris, /qeydiyyat) bounce an already-signed-in visitor to their profile.
 */
export async function gateStudentRoutes(request: NextRequest, response: NextResponse) {
  const supabase = bindSupabase(request, response);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  const locale = (LOCALES as readonly string[]).includes(first) ? first : "az";
  const rest = segments.slice(1).join("/");

  const needsAuth = rest === "profil" || rest.startsWith("profil/");
  const isAuthPage = rest === "giris" || rest === "qeydiyyat";

  if (needsAuth && !user) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/giris`;
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (isAuthPage && user) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/profil`;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
