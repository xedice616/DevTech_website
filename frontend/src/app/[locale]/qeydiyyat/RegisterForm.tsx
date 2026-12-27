"use client";

import { useActionState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { SelectField, TextField } from "@/components/ui/Field";
import { STUDENT_EMAIL_DOMAIN } from "@/lib/auth/domain";
import { MEMBER_FIELDS } from "@/lib/members/fields";
import { registerStudent, type RegisterState } from "./actions";

/** Lumi (AuthLayout) shines brighter with every field that is filled in correctly: `--lit` goes from 0 to 1. */
function lightLumi(event: FormEvent<HTMLFormElement>) {
  const fields = [...event.currentTarget.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")];
  const valid = fields.filter((field) => field.value && field.validity.valid).length;
  event.currentTarget.closest<HTMLElement>(".auth")?.style.setProperty("--lit", String(valid / fields.length));
}

export function RegisterForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(registerStudent.bind(null, locale), {});
  const { error, values } = state;
  const errorFor = (key: NonNullable<RegisterState["error"]>) => (error === key ? t(`auth.errors.${key}`) : undefined);

  return (
    <form action={formAction} onInput={lightLumi} className="mt-8 flex flex-col gap-5">
      {(error === "exists" || error === "generic") && <Alert tone="error">{t(`auth.errors.${error}`)}</Alert>}
      <TextField name="full_name" label={t("auth.fullName")} required autoComplete="name" defaultValue={values?.fullName} error={errorFor("name")} />
      <TextField
        name="email"
        type="email"
        label={t("auth.email")}
        hint={t("auth.emailHint")}
        required
        autoComplete="username"
        pattern={`.+@${STUDENT_EMAIL_DOMAIN.replaceAll(".", "[.]")}`}
        title={t("auth.emailHint")}
        placeholder={`ad.soyad@${STUDENT_EMAIL_DOMAIN}`}
        defaultValue={values?.email}
        error={errorFor("email")}
      />
      {/* The key makes React apply a returned value: it resets a select to its first default after an action. */}
      <SelectField key={values?.field} name="field" label={t("auth.field")} required defaultValue={values?.field ?? ""} error={errorFor("field")}>
        <option value="" disabled>
          {t("auth.fieldPlaceholder")}
        </option>
        {MEMBER_FIELDS.map((f) => (
          <option key={f} value={f}>
            {t(`leaderboard.fields.${f}`)}
          </option>
        ))}
      </SelectField>
      <TextField
        name="password"
        type="password"
        label={t("auth.password")}
        hint={t("auth.passwordHint")}
        required
        minLength={6}
        autoComplete="new-password"
        error={errorFor("password")}
      />
      <button type="submit" disabled={pending} className={buttonClasses({ size: "lg", className: "mt-2 self-start" })}>
        {pending ? t("auth.registering") : t("auth.registerCta")}
      </button>
    </form>
  );
}
