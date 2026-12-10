import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./types";

/**
 * Server Supabase client — cookie-aware, used by server components (public content reads, as `anon`) and admin
 * Server Actions (writes, as the signed-in `authenticated` user). Row Level Security decides what each role may do:
 * public SELECT on published rows, writes only for authenticated admins.
 *
 * In a pure Server Component the cookie store is read-only, so `setAll` may throw — that is caught and ignored
 * (session refresh happens in middleware). In Server Actions / Route Handlers the writes take effect.
 */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component where cookies are read-only; middleware refreshes the session instead.
          }
        },
      },
    },
  );
}
