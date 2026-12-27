"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** `error` is a message key under `profile.errors`. */
export type ProfileState = { error?: "session" | "generic"; ok?: boolean };

/** Normalize an optional URL field: trim, drop if empty, prefix https:// when a scheme is missing. */
function normalizeUrl(raw: FormDataEntryValue | null): string | null {
  const v = String(raw ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

/**
 * Update the signed-in student's own profile. Only the editable columns are written; RLS and a DB trigger
 * block any attempt to touch protected columns (member_no, field, points, etc.). Scoped to the caller's row.
 */
export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "session" };

  const bio = String(formData.get("bio") ?? "").trim() || null;
  const major = String(formData.get("major") ?? "").trim() || null;

  const { error } = await supabase
    .from("members")
    .update({
      bio,
      major,
      github_url: normalizeUrl(formData.get("github_url")),
      linkedin_url: normalizeUrl(formData.get("linkedin_url")),
      website_url: normalizeUrl(formData.get("website_url")),
      avatar_url: String(formData.get("avatar_url") ?? "").trim() || null,
    })
    .eq("user_id", user.id);

  if (error) {
    console.error("Profile update failed:", error.code ?? error.message);
    return { error: "generic" };
  }

  revalidatePath("/az/profil");
  revalidatePath("/en/profil");
  return { ok: true };
}

export type ClaimState = { error?: string; ok?: boolean; certificateId?: string; already?: boolean };

/**
 * Claim a certificate by entering an event code. Validation happens inside the `claim_certificate`
 * SECURITY DEFINER function so the events table (and its codes) stay unreadable from the client.
 * Returns the certificate id on success; distinguishes a fresh claim from an already-held one.
 */
export async function claimCertificate(locale: string, _prev: ClaimState, formData: FormData): Promise<ClaimState> {
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "empty" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "session" };

  // Does the student already hold a certificate? (to tell "new" from "already claimed")
  const { data: before } = await supabase.rpc("get_my_certificates");
  const beforeIds = new Set((before ?? []).map((c) => c.id));

  const { data: certificateId, error } = await supabase.rpc("claim_certificate", { p_code: code });
  if (error) {
    if (error.message.includes("BAD_CODE")) return { error: "bad_code" };
    if (error.message.includes("NO_MEMBER")) return { error: "no_member" };
    return { error: "generic" };
  }
  if (!certificateId) return { error: "generic" };

  revalidatePath(`/${locale === "en" ? "en" : "az"}/profil`);
  return { ok: true, certificateId, already: beforeIds.has(certificateId) };
}

/** Sign the student out and return them to the localized home page. */
export async function signOutStudent(locale: string): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale === "en" ? "en" : "az"}`);
}
