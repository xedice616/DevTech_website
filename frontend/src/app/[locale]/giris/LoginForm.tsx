"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { createClient } from "@/lib/supabase/client";

const LABEL = "block text-sm font-medium text-fg";
const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-fg outline-none transition-colors focus:border-accent";

export function LoginForm() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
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
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="email" className={LABEL}>
          {t("auth.email")}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT}
        />
      </div>
      <div>
        <label htmlFor="password" className={LABEL}>
          {t("auth.password")}
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT}
        />
      </div>
      <button type="submit" disabled={loading} className={buttonClasses({ size: "lg", fullWidth: true })}>
        {loading ? t("auth.loggingIn") : t("auth.loginCta")}
      </button>
    </form>
  );
}
