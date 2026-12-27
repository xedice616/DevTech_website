"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Icon } from "@/components/ui/Icon";
import { useSignedIn } from "./useSignedIn";

/** The page's main call to action: sign up, or, for someone who already has, their own profile. */
export function JoinLink() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const signedIn = useSignedIn();
  return (
    <Link href={`/${locale}/${signedIn ? "profil" : "qeydiyyat"}`} className={buttonClasses({ size: "lg" })} data-lights-join>
      {t(signedIn ? "openProfile" : "registerCta")}
      <Icon name="arrowRight" className="size-4.5" />
    </Link>
  );
}
