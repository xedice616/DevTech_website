import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Whether the currently signed-in user is an admin (mentor). Membership is an explicit row in the
 * `admin_users` allowlist — NOT merely having a session. Public student sign-up means "logged in"
 * no longer implies "admin", so every admin gate must call this.
 *
 * Returns false for anonymous visitors and for any error (fail closed).
 */
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) return false;
  return data != null;
}
