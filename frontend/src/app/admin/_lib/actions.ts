"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEntity, type EntityConfig, type FieldConfig } from "./config";
import { adminDb } from "./db";

type Row = Record<string, unknown>;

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

  const supabase = await adminDb();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessiya bitib. Yenidən daxil ol." };

  const row = buildRow(entity, formData);
  if (!row.slug || String(row.slug).trim() === "") return { error: "Slug mütləqdir." };

  const { error } = id
    ? await supabase.from(entity.table).update(row).eq("id", id)
    : await supabase.from(entity.table).insert(row);

  if (error) {
    if (error.code === "23505") return { error: "Bu slug artıq istifadə olunur. Başqa slug seç." };
    return { error: error.message };
  }

  revalidatePath(`/admin/${entity.key}`);
  redirect(`/admin/${entity.key}`);
}

export async function deleteRow(entityKey: string, id: string): Promise<void> {
  const entity = getEntity(entityKey);
  if (!entity) return;
  const supabase = await adminDb();
  await supabase.from(entity.table).delete().eq("id", id);
  revalidatePath(`/admin/${entity.key}`);
}

export async function setPublished(entityKey: string, id: string, published: boolean): Promise<void> {
  const entity = getEntity(entityKey);
  if (!entity) return;
  const supabase = await adminDb();
  await supabase.from(entity.table).update({ published }).eq("id", id);
  revalidatePath(`/admin/${entity.key}`);
}

export async function signOut(): Promise<void> {
  const supabase = await adminDb();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
