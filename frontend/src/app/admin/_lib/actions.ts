"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/supabase/roles";
import { getEntity, type EntityConfig, type FieldConfig } from "./config";
import { adminDb } from "./db";

type Row = Record<string, unknown>;

/**
 * Resolve the admin Supabase client only for a signed-in admin (mentor). Returns null otherwise —
 * a plain student session must never reach a write action, so every mutation guards with this.
 */
async function requireAdmin(): Promise<SupabaseClient | null> {
  const supabase = await adminDb();
  return (await isAdmin(supabase)) ? supabase : null;
}

function parseField(field: FieldConfig, raw: FormDataEntryValue | null): unknown {
  const v = typeof raw === "string" ? raw : "";
  switch (field.type) {
    case "checkbox":
      return v === "on" || v === "true";
    case "number":
      return v.trim() === "" ? null : Number.parseInt(v, 10);
    case "tags":
    case "gallery":
      try {
        const arr = JSON.parse(v || "[]");
        return Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && x.trim() !== "") : [];
      } catch {
        return [];
      }
    default:
      return v.trim() === "" ? null : v;
  }
}

/** Build a DB row object from submitted form data, driven by the entity config. */
function buildRow(entity: EntityConfig, formData: FormData): Row {
  const row: Row = {};
  for (const field of entity.fields) {
    if (field.localized) {
      row[`${field.name}_az`] = parseField(field, formData.get(`${field.name}_az`));
      row[`${field.name}_en`] = parseField(field, formData.get(`${field.name}_en`));
    } else {
      row[field.name] = parseField(field, formData.get(field.name));
    }
  }
  return row;
}

export type SaveState = { error?: string };

/** Create (id empty) or update a content row. Redirects to the list on success. */
export async function saveRow(entityKey: string, id: string, _prev: SaveState, formData: FormData): Promise<SaveState> {
  const entity = getEntity(entityKey);
  if (!entity) return { error: "Naməlum məzmun növü." };

  const supabase = await requireAdmin();
  if (!supabase) return { error: "Sessiya bitib və ya icazə yoxdur. Yenidən daxil ol." };

  const row = buildRow(entity, formData);
  if (!row.slug || String(row.slug).trim() === "") return { error: "Slug mütləqdir." };

  const { error } = id
    ? await supabase.from(entity.table).update(row).eq("id", id)
    : await supabase.from(entity.table).insert(row);

  if (error) {
    if (error.code === "23505") return { error: "Bu dəyər artıq istifadə olunur (slug və ya kod unikal olmalıdır)." };
    return { error: error.message };
  }

  revalidatePath(`/admin/${entity.key}`);
  redirect(`/admin/${entity.key}`);
}

export async function deleteRow(entityKey: string, id: string): Promise<void> {
  const entity = getEntity(entityKey);
  if (!entity) return;
  const supabase = await requireAdmin();
  if (!supabase) return;
  await supabase.from(entity.table).delete().eq("id", id);
  revalidatePath(`/admin/${entity.key}`);
}

export async function setPublished(entityKey: string, id: string, published: boolean): Promise<void> {
  const entity = getEntity(entityKey);
  if (!entity) return;
  const supabase = await requireAdmin();
  if (!supabase) return;
  await supabase.from(entity.table).update({ published }).eq("id", id);
  revalidatePath(`/admin/${entity.key}`);
}

export async function signOut(): Promise<void> {
  const supabase = await adminDb();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// -------------------------------------------------------------------- Leaderboard points

export type AwardState = { error?: string; ok?: boolean; count?: number };

const MEMBER_FIELDS = ["aiml", "backendPython", "backendJava", "frontend", "embedded"];

/** Award points to a member (one ledger entry). Positive or negative integers are allowed; zero is rejected. */
export async function awardPoints(_prev: AwardState, formData: FormData): Promise<AwardState> {
  const supabase = await requireAdmin();
  if (!supabase) return { error: "Sessiya bitib və ya icazə yoxdur. Yenidən daxil ol." };
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const memberId = String(formData.get("memberId") ?? "").trim();
  const points = Number.parseInt(String(formData.get("points") ?? ""), 10);
  const reason = String(formData.get("reason") ?? "").trim() || null;
  const awardedAt = String(formData.get("awarded_at") ?? "").trim();

  if (!memberId) return { error: "Üzv seçilməyib." };
  if (!Number.isInteger(points) || points === 0) return { error: "Bal sıfırdan fərqli tam ədəd olmalıdır." };

  const { error } = await supabase.from("point_entries").insert({
    member_id: memberId,
    points,
    reason,
    awarded_by: user?.email ?? null,
    ...(awardedAt ? { awarded_at: awardedAt } : {}),
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/points");
  return { ok: true };
}

/** Remove a points entry (undo a mistaken award). */
export async function deletePointEntry(id: string): Promise<void> {
  const supabase = await requireAdmin();
  if (!supabase) return;
  await supabase.from("point_entries").delete().eq("id", id);
  revalidatePath("/admin/points");
}

/** Award the same points to several members at once (a whole lesson's attendees). */
export async function awardPointsBulk(_prev: AwardState, formData: FormData): Promise<AwardState> {
  const supabase = await requireAdmin();
  if (!supabase) return { error: "Sessiya bitib və ya icazə yoxdur. Yenidən daxil ol." };
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const memberIds = formData.getAll("memberIds").map(String).filter(Boolean);
  const points = Number.parseInt(String(formData.get("points") ?? ""), 10);
  const field = String(formData.get("field") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim() || null;
  const awardedAt = String(formData.get("awarded_at") ?? "").trim();

  if (memberIds.length === 0) return { error: "Heç bir tələbə seçilməyib." };
  if (!Number.isInteger(points) || points === 0) return { error: "Bal sıfırdan fərqli tam ədəd olmalıdır." };
  if (!MEMBER_FIELDS.includes(field)) return { error: "Balın verildiyi sahə seçilməlidir." };

  const rows = memberIds.map((member_id) => ({
    member_id,
    points,
    field,
    reason,
    awarded_by: user?.email ?? null,
    ...(awardedAt ? { awarded_at: awardedAt } : {}),
  }));
  const { error } = await supabase.from("point_entries").insert(rows);
  if (error) return { error: error.message };

  revalidatePath("/admin/points");
  return { ok: true, count: memberIds.length };
}

/** Create a new member or update an existing one (id present). Member number is assigned automatically. */
export async function saveMember(_prev: AwardState, formData: FormData): Promise<AwardState> {
  const supabase = await requireAdmin();
  if (!supabase) return { error: "Sessiya bitib və ya icazə yoxdur. Yenidən daxil ol." };

  const id = String(formData.get("id") ?? "").trim();
  const full_name = String(formData.get("full_name") ?? "").trim();
  const field = String(formData.get("field") ?? "").trim();
  const major = String(formData.get("major") ?? "").trim() || null;
  const active = String(formData.get("active") ?? "") === "on";

  if (!full_name) return { error: "Ad və soyad mütləqdir." };
  if (!MEMBER_FIELDS.includes(field)) return { error: "Sahə seçilməlidir." };

  const row = { full_name, field, major, active };
  const { error } = id
    ? await supabase.from("members").update(row).eq("id", id)
    : await supabase.from("members").insert(row);
  if (error) return { error: error.message };

  revalidatePath("/admin/members");
  revalidatePath("/admin/points");
  return { ok: true };
}
