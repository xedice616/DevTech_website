"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { TextArea, TextField } from "@/components/ui/Field";
import { AvatarField } from "./AvatarField";
import { updateProfile, type ProfileState } from "./actions";

export interface ProfileFormValues {
  major: string | null;
  bio: string | null;
  avatarUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
}

export function ProfileForm({ userId, name, initial }: { userId: string; name: string; initial: ProfileFormValues }) {
  const t = useTranslations("profile");
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && <Alert tone="error">{t(`errors.${state.error}`)}</Alert>}
      {state.ok && <Alert tone="success">{t("saved")}</Alert>}
      <AvatarField userId={userId} name={name} initial={initial.avatarUrl} />
      <TextField name="major" label={t("major")} defaultValue={initial.major ?? ""} />
      <TextArea name="bio" label={t("bio")} rows={4} defaultValue={initial.bio ?? ""} />
      <TextField name="linkedin_url" label="LinkedIn" inputMode="url" placeholder="linkedin.com/in/…" defaultValue={initial.linkedinUrl ?? ""} />
      <TextField name="github_url" label="GitHub" inputMode="url" placeholder="github.com/…" defaultValue={initial.githubUrl ?? ""} />
      <TextField name="website_url" label={t("website")} inputMode="url" placeholder="https://…" defaultValue={initial.websiteUrl ?? ""} />
      <button type="submit" disabled={pending} className={buttonClasses({ className: "mt-1 self-start" })}>
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
