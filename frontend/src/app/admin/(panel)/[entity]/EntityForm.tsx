"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveRow, type SaveState } from "../../_lib/actions";
import type { EntityConfig, FieldConfig } from "../../_lib/config";
import { GalleryField, ImageField } from "./ImageField";
import { TagsField } from "./TagsField";

type Row = Record<string, unknown>;

function asString(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}
function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.map(String) : [];
}

export function EntityForm({
  entity,
  id,
  initial,
}: {
  entity: EntityConfig;
  id: string;
  initial: Row;
}) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(
    (prev, fd) => saveRow(entity.key, id, prev, fd),
    {},
  );

  function renderInput(field: FieldConfig, name: string) {
    const value = initial[name];
    switch (field.type) {
      case "textarea":
        return <textarea name={name} defaultValue={asString(value)} rows={3} />;
      case "longtext":
        return <textarea name={name} defaultValue={asString(value)} className="adm--long" />;
      case "select":
        return (
          <select name={name} defaultValue={asString(value)}>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      case "number":
        return <input type="number" name={name} defaultValue={asString(value)} />;
      case "date":
        return <input type="date" name={name} defaultValue={asString(value)} />;
      case "url":
        return <input type="url" name={name} defaultValue={asString(value)} placeholder="https://…" />;
      case "tags":
        return <TagsField name={name} initial={asStringArray(value)} />;
      case "image":
        return <ImageField name={name} initial={asString(value) || null} folder={entity.key} />;
      case "gallery":
        return <GalleryField name={name} initial={asStringArray(value)} folder={entity.key} />;
      default:
        return <input type="text" name={name} defaultValue={asString(value)} required={field.required} />;
    }
  }

  function renderField(field: FieldConfig) {
    if (field.type === "checkbox") {
      const current = initial[field.name];
      const checked = id === "" ? current !== false : Boolean(current);
      return (
        <div className="adm__field adm__check" key={field.name}>
          <input type="checkbox" id={field.name} name={field.name} defaultChecked={checked} />
          <label htmlFor={field.name} style={{ fontWeight: 600 }}>
            {field.label}
          </label>
        </div>
      );
    }

    if (field.localized) {
      return (
        <div className="adm__field" key={field.name}>
          <label>
            {field.label}
            {field.required && " *"}
          </label>
          {field.help && <small>{field.help}</small>}
          <div className="adm__loc">
            <div className="adm__loc-col">
              <span className="adm__lang">Azərbaycanca</span>
              {renderInput(field, `${field.name}_az`)}
            </div>
            <div className="adm__loc-col">
              <span className="adm__lang">English</span>
              {renderInput(field, `${field.name}_en`)}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="adm__field" key={field.name}>
        <label htmlFor={field.name}>
          {field.label}
          {field.required && " *"}
        </label>
        {field.help && <small>{field.help}</small>}
        {renderInput(field, field.name)}
      </div>
    );
  }

  return (
    <form action={formAction} className="adm__form">
      {state.error && <div className="adm__error">{state.error}</div>}
      {entity.fields.map(renderField)}
      <div className="adm__formactions">
        <button type="submit" className="adm__btn adm__btn--primary" disabled={pending}>
          {pending ? "Yadda saxlanılır…" : "Yadda saxla"}
        </button>
        <Link href={`/admin/${entity.key}`} className="adm__btn">
          Ləğv et
        </Link>
      </div>
    </form>
  );
}
