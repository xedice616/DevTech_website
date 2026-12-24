"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/**
 * Auth-aware account entry in the header: signed-out → "Giriş" (login), signed-in → "Profil".
 * Starts in the signed-out state (matching SSR) and upgrades once the browser confirms a session,
 * so there is no hydration mismatch. Fails safe to the login link when Supabase env is unavailable.
 */
export function AccountLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    let unsub: (() => void) | undefined;
    (async () => {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (active) setLoggedIn(!!user);
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) setLoggedIn(!!session?.user);
        });
        unsub = () => data.subscription.unsubscribe();
      } catch {
        // No Supabase env (e.g. unit tests) — keep the signed-out link.
      }
    })();
    return () => {
      active = false;
      unsub?.();
    };
  }, []);

  const href = `/${locale}/${loggedIn ? "profil" : "giris"}`;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-muted",
        className,
      )}
    >
      {loggedIn ? t("navProfile") : t("navLogin")}
    </Link>
  );
}
