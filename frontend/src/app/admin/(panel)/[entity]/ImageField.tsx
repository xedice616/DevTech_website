"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "content";

function slugifyName(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : "";
  const base = (dot >= 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  return `${Date.now()}-${base || "file"}${ext}`;
}

async function uploadOne(folder: string, file: File): Promise<string> {
  const supabase = createClient();
  const path = `${folder}/${slugifyName(file.name)}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Single image: uploads to Storage, stores the public URL in a hidden input named `name`. */
export function ImageField({ name, initial, folder }: { name: string; initial: string | null; folder: string }) {
  const [url, setUrl] = useState<string>(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      setUrl(await uploadOne(folder, file));
    } catch {
      setErr("Yükləmə alınmadı.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="adm__img">
      <input type="hidden" name={name} value={url} />
      {url ? (
        <Image src={url} alt="" width={84} height={84} className="adm__img-preview" unoptimized />
      ) : (
        <div className="adm__img-preview" />
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <input type="file" accept="image/*" onChange={onPick} disabled={busy} />
        {url && (
          <button type="button" className="adm__btn adm__btn--sm adm__btn--danger" onClick={() => setUrl("")}>
            Şəkli sil
          </button>
        )}
        {busy && <small>Yüklənir…</small>}
        {err && <small style={{ color: "var(--adm-danger)" }}>{err}</small>}
      </div>
    </div>
  );
}

/** Multiple images: stores a JSON array of public URLs in a hidden input named `name`. */
export function GalleryField({ name, initial, folder }: { name: string; initial: string[]; folder: string }) {
  const [urls, setUrls] = useState<string[]>(initial ?? []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    setErr(null);
    try {
      const added = await Promise.all(files.map((f) => uploadOne(folder, f)));
      setUrls((prev) => [...prev, ...added]);
    } catch {
      setErr("Bəzi şəkillər yüklənmədi.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <div className="adm__gallery" style={{ marginBottom: 10 }}>
        {urls.map((u, i) => (
          <div className="adm__gallery-item" key={u + i}>
            <Image src={u} alt="" width={92} height={92} unoptimized />
            <button type="button" onClick={() => setUrls((prev) => prev.filter((_, j) => j !== i))}>
              ×
            </button>
          </div>
        ))}
      </div>
      <input type="file" accept="image/*" multiple onChange={onPick} disabled={busy} />
      {busy && <small style={{ display: "block", marginTop: 6 }}>Yüklənir…</small>}
      {err && <small style={{ display: "block", marginTop: 6, color: "var(--adm-danger)" }}>{err}</small>}
    </div>
  );
}
