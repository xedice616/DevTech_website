"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { TextField } from "@/components/ui/Field";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) {
      setError(t("auth.loginError"));
      setLoading(false);
      return;
    }
    // Full navigation so the refreshed session cookie is picked up by middleware.
    router.push(`/${locale}/profil`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
      {error && <Alert tone="error">{error}</Alert>}
      <TextField type="email" name="email" label={t("auth.email")} autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField
        type="password"
        name="password"
        label={t("auth.password")}
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" disabled={loading} className={buttonClasses({ size: "lg", className: "mt-2 self-start" })}>
        {loading ? t("auth.loggingIn") : t("auth.loginCta")}
      </button>
    </form>
  );
}
