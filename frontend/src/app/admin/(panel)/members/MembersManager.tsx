"use client";

import { useActionState, useMemo, useState } from "react";
import { saveMember, type AwardState } from "../../_lib/actions";

const FIELD_LABELS: Record<string, string> = {
  aiml: "AI / ML",
  backendPython: "Backend Python",
  backendJava: "Backend Java",
  frontend: "Frontend",
  embedded: "Embedded",
};
const FIELDS = ["aiml", "backendPython", "backendJava", "frontend", "embedded"];

type Member = { id: string; full_name: string; field: string; major: string | null; active: boolean; member_no: number };

/**
 * Members admin: add a new student or edit an existing one (name, field, university major, active). A new member is
 * assigned the next id number automatically; deactivating one hides it from the public leaderboard without losing
 * its points history.
 */
export function MembersManager({ members }: { members: Member[] }) {
  const [state, action, pending] = useActionState<AwardState, FormData>(saveMember, {});
  const [editing, setEditing] = useState<Member | null>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => !q || m.full_name.toLowerCase().includes(q) || String(m.member_no).includes(q));
  }, [members, query]);

  return (
    <div className="pts">
      <form action={action} className="pts__form adm__card" key={editing?.id ?? "new"}>
        <h2 className="pts__h">{editing ? "Üzvü düzəlt" : "Yeni üzv"}</h2>
        {state.error && <p className="pts__msg pts__msg--err">{state.error}</p>}
        {state.ok && <p className="pts__msg pts__msg--ok">Yadda saxlanıldı.</p>}
        {editing && <input type="hidden" name="id" value={editing.id} />}

        <label className="pts__label">
          Ad və soyad
          <input name="full_name" required defaultValue={editing?.full_name ?? ""} className="pts__input" />
        </label>
        <div className="pts__row2">
          <label className="pts__label">
            Sahə
            <select name="field" required defaultValue={editing?.field ?? ""} className="pts__input">
              <option value="" disabled>
                Seç…
              </option>
              {FIELDS.map((f) => (
                <option key={f} value={f}>
                  {FIELD_LABELS[f]}
                </option>
              ))}
            </select>
          </label>
          <label className="pts__label pts__label--check">
            <input type="checkbox" name="active" defaultChecked={editing ? editing.active : true} /> Aktiv (reytinqdə göstərilir)
          </label>
        </div>
        <label className="pts__label">
          İxtisas (universitet)
          <input name="major" defaultValue={editing?.major ?? ""} className="pts__input" placeholder="məs. İnformasiya Texnologiyaları, 1-ci kurs" />
        </label>
        <div className="pts__picker-actions">
          <button type="submit" className="adm__btn" disabled={pending}>
            {pending ? "Saxlanılır…" : editing ? "Yadda saxla" : "Əlavə et"}
          </button>
          {editing && (
            <button type="button" className="adm__btn adm__btn--sm" onClick={() => setEditing(null)}>
              Ləğv et
            </button>
          )}
        </div>
      </form>

      <div className="pts__recent adm__card">
        <h2 className="pts__h">Üzvlər ({members.length})</h2>
        <input type="search" placeholder="Axtar (ad / #nömrə)…" value={query} onChange={(e) => setQuery(e.target.value)} className="pts__input" style={{ marginBottom: 12 }} />
        <ul className="pts__list">
          {filtered.slice(0, 100).map((m) => (
            <li key={m.id} className="pts__item">
              <span className="pts__item-text">
                <strong>{m.full_name}</strong> · #{m.member_no} · {FIELD_LABELS[m.field] ?? m.field}
                {m.major ? ` · ${m.major}` : ""}
                {!m.active ? " · (deaktiv)" : ""}
              </span>
              <button
                type="button"
                className="adm__btn adm__btn--sm"
                onClick={() => {
                  setEditing(m);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Düzəlt
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="adm__sub">Üzv tapılmadı.</li>}
        </ul>
        {filtered.length > 100 && <p className="adm__sub">İlk 100 göstərilir — axtarışla daralt.</p>}
      </div>
    </div>
  );
}
