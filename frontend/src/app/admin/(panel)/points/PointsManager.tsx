"use client";

import { useActionState, useMemo, useState } from "react";
import { awardPointsBulk, deletePointEntry, type AwardState } from "../../_lib/actions";

const FIELD_LABELS: Record<string, string> = {
  aiml: "AI / ML",
  backendPython: "Backend Python",
  backendJava: "Backend Java",
  frontend: "Frontend",
  embedded: "Embedded",
};
const FIELDS = ["aiml", "backendPython", "backendJava", "frontend", "embedded"];

type Member = { id: string; full_name: string; field: string; member_no: number };
type Recent = { id: string; points: number; reason: string | null; awarded_at: string; memberName: string };

/**
 * Admin points panel. A mentor selects a lesson's attendees (search + field filter + checkboxes), enters the
 * points once, and awards them all at once. Each award is one ledger entry, so the public leaderboard and every
 * member's history update immediately. The most recent awards can be reviewed and undone below.
 */
export function PointsManager({ members, totals, recent }: { members: Member[]; totals: Record<string, number>; recent: Recent[] }) {
  const [state, action, pending] = useActionState<AwardState, FormData>(awardPointsBulk, {});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (fieldFilter === "all" || m.field === fieldFilter) &&
        (!q || m.full_name.toLowerCase().includes(q) || String(m.member_no).includes(q)),
    );
  }, [members, query, fieldFilter]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectAllFiltered = () => setSelected((prev) => new Set([...prev, ...filtered.map((m) => m.id)]));
  const clearSelection = () => setSelected(new Set());

  return (
    <div className="pts">
      <form action={action} className="pts__form adm__card">
        <h2 className="pts__h">Bal ver</h2>
        {state.error && <p className="pts__msg pts__msg--err">{state.error}</p>}
        {state.ok && <p className="pts__msg pts__msg--ok">{state.count} tələbəyə bal əlavə olundu.</p>}

        <div className="pts__row2">
          <label className="pts__label">
            Bal
            <input name="points" type="number" required placeholder="məs. 10" className="pts__input" defaultValue={10} />
          </label>
          <label className="pts__label">
            Tarix
            <input name="awarded_at" type="date" defaultValue={today} className="pts__input" />
          </label>
        </div>
        <label className="pts__label">
          Sahə (bal hansı sahə üçündür)
          <select name="field" required defaultValue="" className="pts__input">
            <option value="" disabled>
              Sahə seç…
            </option>
            {FIELDS.map((f) => (
              <option key={f} value={f}>
                {FIELD_LABELS[f]}
              </option>
            ))}
          </select>
        </label>
        <label className="pts__label">
          Qeyd (dərs / səbəb)
          <input name="reason" type="text" placeholder="məs. Backend Java dərsi" className="pts__input" />
        </label>

        <div className="pts__picker-head">
          <strong>Tələbələr</strong>
          <span className="pts__count">{selected.size} seçilib</span>
        </div>
        <div className="pts__filters">
          <input type="search" placeholder="Axtar (ad / #nömrə)…" value={query} onChange={(e) => setQuery(e.target.value)} className="pts__input" />
          <select value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value)} className="pts__input">
            <option value="all">Bütün sahələr</option>
            {FIELDS.map((f) => (
              <option key={f} value={f}>
                {FIELD_LABELS[f]}
              </option>
            ))}
          </select>
        </div>
        <div className="pts__picker-actions">
          <button type="button" className="adm__btn adm__btn--sm" onClick={selectAllFiltered}>
            Hamısını seç ({filtered.length})
          </button>
          <button type="button" className="adm__btn adm__btn--sm" onClick={clearSelection}>
            Təmizlə
          </button>
        </div>

        <ul className="pts__members">
          {filtered.map((m) => (
            <li key={m.id}>
              <label className="pts__member">
                <input type="checkbox" checked={selected.has(m.id)} onChange={() => toggle(m.id)} />
                <span className="pts__member-name">{m.full_name}</span>
                <span className="pts__member-meta">
                  #{m.member_no} · {FIELD_LABELS[m.field] ?? m.field} · {totals[m.id] ?? 0} bal
                </span>
              </label>
            </li>
          ))}
          {filtered.length === 0 && <li className="adm__sub">Tələbə tapılmadı.</li>}
        </ul>

        {[...selected].map((id) => (
          <input key={id} type="hidden" name="memberIds" value={id} />
        ))}
        <button type="submit" className="adm__btn" disabled={pending || selected.size === 0}>
          {pending ? "Əlavə olunur…" : `${selected.size} tələbəyə bal ver`}
        </button>
      </form>

      <div className="pts__recent adm__card">
        <h2 className="pts__h">Son ballar</h2>
        {recent.length === 0 ? (
          <p className="adm__sub">Hələ bal verilməyib.</p>
        ) : (
          <ul className="pts__list">
            {recent.map((r) => (
              <li key={r.id} className="pts__item">
                <span className="pts__item-text">
                  <strong>{r.memberName}</strong> · {r.points > 0 ? `+${r.points}` : r.points} bal
                  {r.reason ? ` · ${r.reason}` : ""} · {r.awarded_at}
                </span>
                <form action={deletePointEntry.bind(null, r.id)}>
                  <button type="submit" className="adm__btn adm__btn--sm" aria-label="Sil">
                    Sil
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
