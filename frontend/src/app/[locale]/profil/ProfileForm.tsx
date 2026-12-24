"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { AvatarField } from "./AvatarField";
import { updateProfile, type ProfileState } from "./actions";

const LABEL = "block text-sm font-medium text-fg";
const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-fg outline-none transition-colors focus:border-accent";

export interface ProfileFormValues {
  major: string | null;
  bio: string | null;
  avatarUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
}

export function ProfileForm({ userId, initial }: { userId: string; initial: ProfileFormValues }) {
  const t = useTranslations("profile");
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-fg">
          {t("saved")}
        </p>
      )}

      <div>
        <span className={LABEL}>{t("avatar")}</span>
        <div className="mt-1.5">
          <AvatarField userId={userId} initial={initial.avatarUrl} />
        </div>
      </div>

      <div>
        <label htmlFor="major" className={LABEL}>
          {t("major")}
        </label>
        <input id="major" name="major" type="text" defaultValue={initial.major ?? ""} className={INPUT} />
      </div>

      <div>
        <label htmlFor="bio" className={LABEL}>
          {t("bio")}
        </label>
        <textarea id="bio" name="bio" rows={4} defaultValue={initial.bio ?? ""} className={INPUT} />
      </div>

      <div>
        <label htmlFor="linkedin_url" className={LABEL}>
          LinkedIn
        </label>
        <input
          id="linkedin_url"
          name="linkedin_url"
          type="text"
          inputMode="url"
          defaultValue={initial.linkedinUrl ?? ""}
          placeholder="linkedin.com/in/…"
          className={INPUT}
        />
      </div>

      <div>
        <label htmlFor="github_url" className={LABEL}>
          GitHub
        </label>
        <input
          id="github_url"
          name="github_url"
          type="text"
          inputMode="url"
          defaultValue={initial.githubUrl ?? ""}
          placeholder="github.com/…"
          className={INPUT}
        />
      </div>

      <div>
        <label htmlFor="website_url" className={LABEL}>
          {t("website")}
        </label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          inputMode="url"
          defaultValue={initial.websiteUrl ?? ""}
          placeholder="https://…"
          className={INPUT}
        />
      </div>

      <button type="submit" disabled={pending} className={buttonClasses({ className: "self-start" })}>
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
