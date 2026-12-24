"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = { error?: string; ok?: boolean };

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
  if (!user) return { error: "Sessiya bitib. Yenidən daxil ol." };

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

  if (error) return { error: error.message };

  revalidatePath("/az/profil");
  revalidatePath("/en/profil");
  return { ok: true };
}

/** Sign the student out and return them to the localized home page. */
export async function signOutStudent(locale: string): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale === "en" ? "en" : "az"}`);
}
