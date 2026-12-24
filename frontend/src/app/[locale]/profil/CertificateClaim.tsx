"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { claimCertificate, type ClaimState } from "./actions";

const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-fg outline-none transition-colors focus:border-accent";

type ErrKey = "errorEmpty" | "errorSession" | "errorBadCode" | "errorNoMember" | "errorGeneric";
const ERROR_KEY: Record<string, ErrKey> = {
  empty: "errorEmpty",
  session: "errorSession",
  bad_code: "errorBadCode",
  no_member: "errorNoMember",
  generic: "errorGeneric",
};

export function CertificateClaim({ locale }: { locale: string }) {
  const t = useTranslations("certificates");
  const [state, formAction, pending] = useActionState<ClaimState, FormData>(
    claimCertificate.bind(null, locale),
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor="code" className="block text-sm font-medium text-fg">
          {t("codeLabel")}
        </label>
        <input
          id="code"
          name="code"
          type="text"
          autoComplete="off"
          placeholder={t("codePlaceholder")}
          className={INPUT}
        />
        {state.error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {t(ERROR_KEY[state.error] ?? "errorGeneric")}
          </p>
        )}
        {state.ok && state.certificateId && (
          <p role="status" className="mt-2 text-sm text-fg">
            {state.already ? t("already") : t("success")}{" "}
            <Link href={`/${locale}/sertifikat/${state.certificateId}`} className="font-medium text-accent underline">
              {t("view")}
            </Link>
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className={buttonClasses({ className: "shrink-0" })}>
        {pending ? t("claiming") : t("claimCta")}
      </button>
    </form>
  );
}
