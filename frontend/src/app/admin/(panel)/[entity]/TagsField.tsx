"use client";

import { useState } from "react";

/** Edits a string array (skills, tech stack). Stores a JSON array in a hidden input named `name`. */
export function TagsField({ name, initial }: { name: string; initial: string[] }) {
  const [tags, setTags] = useState<string[]>(initial ?? []);
  const [draft, setDraft] = useState("");

  function add(value: string) {
    const v = value.trim();
    if (v && !tags.includes(v)) setTags((prev) => [...prev, v]);
    setDraft("");
  }
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  }

  return (
    <div className="adm__tags">
      <input type="hidden" name={name} value={JSON.stringify(tags)} />
      {tags.map((t, i) => (
        <span className="adm__tag" key={t + i}>
          {t}
          <button type="button" onClick={() => setTags((prev) => prev.filter((_, j) => j !== i))}>
            ×
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        placeholder="Yaz və Enter"
      />
    </div>
  );
}
