import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Cookie-aware Supabase client for the admin panel, typed loosely so generic, config-driven queries can address
 * tables and columns by name (the typed client requires literal table names). Access is still the signed-in
 * `authenticated` user, enforced by RLS.
 */
export async function adminDb(): Promise<SupabaseClient> {
  return (await createClient()) as unknown as SupabaseClient;
}
