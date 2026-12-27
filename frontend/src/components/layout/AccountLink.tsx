"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { useSignedIn } from "./useSignedIn";

/** On phones the header is tight: the button gives way so the logo and the menu keep their size. */
const COMPACT = "max-sm:px-3.5 max-sm:text-sm";

/** Signed out: "Log in" and the sign-up button. Signed in: the student's profile. */
export function AccountLink({ onClick }: { onClick?: () => void }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const signedIn = useSignedIn();
  return (
    <div className="hd__account" data-signed-in={signedIn || undefined}>
      {signedIn ? (
        <Link href={`/${locale}/profil`} onClick={onClick} className={buttonClasses({ className: COMPACT })}>
          {t("navProfile")}
        </Link>
      ) : (
        <>
          <Link href={`/${locale}/giris`} onClick={onClick} className="hd__login">
            {t("navLogin")}
          </Link>
          <Link href={`/${locale}/qeydiyyat`} onClick={onClick} className={buttonClasses({ className: COMPACT })}>
            {t("navRegister")}
          </Link>
        </>
      )}
    </div>
  );
}
