"use server";

import { redirect } from "next/navigation";
import { isStudentEmail } from "@/lib/auth/domain";
import { isMemberField } from "@/lib/members/fields";
import { createClient } from "@/lib/supabase/server";

export type RegisterState = { error?: string };

/**
 * Register a student account. Enforces the university email domain and a valid field server-side
 * (the client form only hints). Email confirmation is off, so a successful sign-up yields a live
 * session immediately; the `members` row is created by the `handle_new_user` DB trigger.
 */
export async function registerStudent(locale: string, _prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const field = String(formData.get("field") ?? "").trim();

  if (!fullName) return { error: "Ad və soyad mütləqdir." };
  if (!isStudentEmail(email)) return { error: "Yalnız universitet e-poçtu ilə (@std.beu.edu.az) qeydiyyat mümkündür." };
  if (password.length < 6) return { error: "Parol ən azı 6 simvol olmalıdır." };
  if (!isMemberField(field)) return { error: "Sahə seçilməlidir." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, field } },
  });

  if (error) {
    if (error.code === "user_already_exists" || /already registered/i.test(error.message)) {
      return { error: "Bu e-poçt artıq qeydiyyatdan keçib. Daxil ol." };
    }
    return { error: error.message };
  }

  redirect(`/${locale === "en" ? "en" : "az"}/profil`);
}
