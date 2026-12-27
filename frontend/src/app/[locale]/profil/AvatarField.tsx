"use client";

import { useId, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { Portrait } from "@/components/ui/Portrait";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "avatars";

function fileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : ".jpg";
  return `${Date.now()}${ext}`;
}

/**
 * Avatar picker: uploads the chosen image to the `avatars` bucket under the user's own folder
 * (`{userId}/…`, enforced by Storage RLS) and keeps the resulting public URL in a hidden input.
 */
export function AvatarField({ userId, name, initial }: { userId: string; name: string; initial: string | null }) {
  const t = useTranslations("profile");
  const id = useId();
  const [url, setUrl] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const supabase = createClient();
      const path = `${userId}/${fileName(file.name)}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      setUrl(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    } catch {
      setErr(t("avatarError"));
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-5">
      <input type="hidden" name="avatar_url" value={url} />
      <Portrait name={name} src={url || null} sizes="96px" className="size-24 shrink-0" />
      <div className="flex min-w-0 flex-col items-start">
        <label htmlFor={id} className="font-semibold">
          {t("avatar")}
        </label>
        <input id={id} type="file" accept="image/*" onChange={onPick} disabled={busy} className="file-input" />
        {url && (
          <button type="button" onClick={() => setUrl("")} className="min-h-11 text-sm font-medium text-danger underline underline-offset-4">
            {t("avatarRemove")}
          </button>
        )}
        <p role="status" className="text-sm text-fg-muted">
          {busy && t("avatarUploading")}
        </p>
        {err && (
          <p role="alert" className="text-sm font-medium text-danger">
            {err}
          </p>
        )}
      </div>
    </div>
  );
}
