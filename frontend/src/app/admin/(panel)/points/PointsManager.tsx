"use client";

import { useActionState } from "react";
import { awardPoints, deletePointEntry, type AwardState } from "../../_lib/actions";

const FIELD_LABELS: Record<string, string> = {
  aiml: "AI / ML",
  backendPython: "Backend Python",
  backendJava: "Backend Java",
  frontend: "Frontend",
  embedded: "Embedded",
};

type Member = { id: string; full_name: string; field: string };
type Recent = { id: string; points: number; reason: string | null; awarded_at: string; memberName: string };

/**
 * Admin points panel: award points to a member (one ledger entry each) and review / undo the most recent awards.
 * The public leaderboard aggregates these entries, so a saved award shows up on the site immediately.
 */
export function PointsManager({
  members,
  totals,
  recent,
}: {
  members: Member[];
  totals: Record<string, number>;
  recent: Recent[];
}) {
  const [state, action, pending] = useActionState<AwardState, FormData>(awardPoints, {});
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="pts">
      <form action={action} className="pts__form adm__card" key={state.ok ? "sent" : "form"}>
        <h2 className="pts__h">Bal ver</h2>
        {state.error && <p className="pts__msg pts__msg--err">{state.error}</p>}
        {state.ok && <p className="pts__msg pts__msg--ok">Bal əlavə olundu.</p>}

        <label className="pts__label">
          Üzv
          <select name="memberId" required defaultValue="" className="pts__input">
            <option value="" disabled>
              Üzv seç…
            </option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name} — {FIELD_LABELS[m.field] ?? m.field} ({totals[m.id] ?? 0} bal)
              </option>
            ))}
          </select>
        </label>

        <div className="pts__row2">
          <label className="pts__label">
            Bal
            <input name="points" type="number" required placeholder="məs. 10" className="pts__input" />
          </label>
          <label className="pts__label">
            Tarix
            <input name="awarded_at" type="date" defaultValue={today} className="pts__input" />
          </label>
        </div>

        <label className="pts__label">
          Qeyd (dərs / səbəb)
          <input name="reason" type="text" placeholder="məs. Dərs 3 — fəal iştirak" className="pts__input" />
        </label>

        <button type="submit" className="adm__btn" disabled={pending}>
          {pending ? "Əlavə olunur…" : "Bal ver"}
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
