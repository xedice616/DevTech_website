"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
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
export function AvatarField({ userId, initial }: { userId: string; initial: string | null }) {
  const t = useTranslations("profile");
  const [url, setUrl] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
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
    <div className="flex items-center gap-4">
      <input type="hidden" name="avatar_url" value={url} />
      {url ? (
        <Image src={url} alt="" width={72} height={72} className="size-[72px] rounded-full object-cover" unoptimized />
      ) : (
        <div className="size-[72px] rounded-full bg-surface-muted" />
      )}
      <div className="flex flex-col gap-2">
        <input type="file" accept="image/*" onChange={onPick} disabled={busy} className="text-sm text-fg-muted" />
        {url && (
          <button type="button" onClick={() => setUrl("")} className="self-start text-xs text-red-600 hover:underline">
            {t("avatarRemove")}
          </button>
        )}
        {busy && <small className="text-fg-muted">{t("avatarUploading")}</small>}
        {err && <small className="text-red-600">{err}</small>}
      </div>
    </div>
  );
}
