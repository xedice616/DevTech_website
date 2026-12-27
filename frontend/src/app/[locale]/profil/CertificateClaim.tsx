"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { claimCertificate, type ClaimState } from "./actions";

const ERROR_KEYS = {
  empty: "errorEmpty",
  session: "errorSession",
  bad_code: "errorBadCode",
  no_member: "errorNoMember",
  generic: "errorGeneric",
} as const;

/** The code given out at an event turns into that event's certificate. */
export function CertificateClaim({ locale }: { locale: string }) {
  const t = useTranslations("certificates");
  const [state, formAction, pending] = useActionState<ClaimState, FormData>(claimCertificate.bind(null, locale), {});
  const error = state.error ? t(ERROR_KEYS[state.error as keyof typeof ERROR_KEYS] ?? "errorGeneric") : null;

  return (
    <form action={formAction} className="mt-6">
      <label htmlFor="code" className="font-semibold">
        {t("codeLabel")}
      </label>
      <div className="claim__row">
        <input
          id="code"
          name="code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={t("codePlaceholder")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          className="claim__code"
        />
        <button type="submit" disabled={pending} className={buttonClasses({ size: "lg" })}>
          {pending ? t("claiming") : t("claimCta")}
        </button>
      </div>
      {error && (
        <p id="code-error" role="alert" className="mt-3 font-medium text-danger">
          {error}
        </p>
      )}
      {state.ok && state.certificateId && (
        <p role="status" className="claim__done">
          {state.already ? t("already") : t("success")}{" "}
          <Link href={`/${locale}/sertifikat/${state.certificateId}`} className="font-semibold underline underline-offset-4">
            {t("view")}
          </Link>
        </p>
      )}
    </form>
  );
}
