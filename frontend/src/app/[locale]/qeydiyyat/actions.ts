"use server";

import { redirect } from "next/navigation";
import { isStudentEmail } from "@/lib/auth/domain";
import { isMemberField } from "@/lib/members/fields";
import { createClient } from "@/lib/supabase/server";

/** Message key under `auth.errors`. */
export type RegisterError = "name" | "email" | "password" | "field" | "exists" | "generic";

/** On an error the form gets back what was typed (never the password), so nothing has to be typed twice. */
export type RegisterState = { error?: RegisterError; values?: { fullName: string; email: string; field: string } };

/**
 * Register a student account. Enforces the university email domain and a valid field server-side
 * (the client form only hints). Email confirmation is off, so a successful sign-up yields a live
 * session immediately. The `handle_new_user` DB trigger gives the account its `members` row: the existing one when the
 * email and the name both match a student already on the leaderboard (they keep their number, points and field), a new
 * one otherwise.
 */
export async function registerStudent(locale: string, _prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const field = String(formData.get("field") ?? "").trim();
  const fail = (error: RegisterError): RegisterState => ({ error, values: { fullName, email, field } });

  if (!fullName) return fail("name");
  if (!isStudentEmail(email)) return fail("email");
  if (!isMemberField(field)) return fail("field");
  if (password.length < 6) return fail("password");

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, field } },
  });

  if (error) {
    if (error.code === "user_already_exists" || /already registered/i.test(error.message)) return fail("exists");
    if (error.code === "weak_password") return fail("password");
    console.error("Sign-up failed:", error.code ?? error.message);
    return fail("generic");
  }

  redirect(`/${locale === "en" ? "en" : "az"}/profil`);
}
