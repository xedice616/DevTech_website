"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { STUDENT_EMAIL_DOMAIN } from "@/lib/auth/domain";
import { MEMBER_FIELDS } from "@/lib/members/fields";
import { registerStudent, type RegisterState } from "./actions";

const LABEL = "block text-sm font-medium text-fg";
const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-fg outline-none transition-colors focus:border-accent";

export function RegisterForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    registerStudent.bind(null, locale),
    {},
  );

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-5">
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="full_name" className={LABEL}>
          {t("auth.fullName")}
        </label>
        <input id="full_name" name="full_name" type="text" required autoComplete="name" className={INPUT} />
      </div>

      <div>
        <label htmlFor="email" className={LABEL}>
          {t("auth.email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder={`ad.soyad@${STUDENT_EMAIL_DOMAIN}`}
          className={INPUT}
        />
        <p className="mt-1.5 text-xs text-fg-muted">{t("auth.emailHint")}</p>
      </div>

      <div>
        <label htmlFor="field" className={LABEL}>
          {t("auth.field")}
        </label>
        <select id="field" name="field" required defaultValue="" className={INPUT}>
          <option value="" disabled>
            {t("auth.fieldPlaceholder")}
          </option>
          {MEMBER_FIELDS.map((f) => (
            <option key={f} value={f}>
              {t(`leaderboard.fields.${f}`)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="password" className={LABEL}>
          {t("auth.password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className={INPUT}
        />
      </div>

      <button type="submit" disabled={pending} className={buttonClasses({ size: "lg", fullWidth: true })}>
        {pending ? t("auth.registering") : t("auth.registerCta")}
      </button>
    </form>
  );
}
