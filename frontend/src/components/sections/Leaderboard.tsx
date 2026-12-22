"use client";

import { type CSSProperties, useId, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { initials } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import type { LeaderboardEntry, MemberField, PointLogEntry } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const FIELDS: MemberField[] = ["aiml", "backendPython", "backendJava", "frontend", "embedded"];
const TOP_N = 10;

type Tab = "all" | MemberField;

/** `YYYY-MM-DD` → `DD.MM.YYYY` for display (dates are stored as plain calendar dates). */
function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}.${m}.${y}` : iso;
}

/** A deterministic, pleasant avatar hue from the member's stable number, so each person keeps the same colour. */
function avatarHue(no: number): number {
  return (no * 47) % 360;
}

/**
 * The members leaderboard: a summary strip, an "All" tab plus one per learning field (each with a count), a search
 * box, and a ranked list. Members are placed by dense ranking (equal points share a place — 1st, then everyone on
 * the next total is 2nd …), the top three places wear gold / silver / bronze and the leader a crown. Each member
 * shows a coloured initials avatar and a stable id (#1001), and expands to reveal their field, university major and
 * the full history of when and why they earned points. Until any points exist a friendly empty state is shown.
 */
export function Leaderboard({ entries, log }: { entries: LeaderboardEntry[]; log: PointLogEntry[] }) {
  const t = useTranslations("leaderboard");
  const baseId = useId();
  const [tab, setTab] = useState<Tab>("all");
  const [expanded, setExpanded] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const anyPoints = useMemo(() => entries.some((e) => e.totalPoints > 0), [entries]);

  const stats = useMemo(() => {
    const totalPoints = entries.reduce((sum, e) => sum + e.totalPoints, 0);
    const lessons = new Set(log.map((l) => `${l.awardedAt}|${l.reason ?? ""}`)).size;
    return { members: entries.length, totalPoints, lessons };
  }, [entries, log]);

  const fieldCounts = useMemo(() => {
    const counts: Record<string, number> = { all: entries.length, aiml: 0, backendPython: 0, backendJava: 0, frontend: 0, embedded: 0 };
    for (const e of entries) counts[e.field] = (counts[e.field] ?? 0) + 1;
    return counts;
  }, [entries]);

  const historyByMember = useMemo(() => {
    const map = new Map<string, PointLogEntry[]>();
    for (const entry of log) {
      const list = map.get(entry.memberId);
      if (list) list.push(entry);
      else map.set(entry.memberId, [entry]);
    }
    return map;
  }, [log]);

  const ranked = useMemo(() => {
    const list = tab === "all" ? entries : entries.filter((e) => e.field === tab);
    // Dense ranking by points: each distinct points total is one place everyone on it shares (the list is already
    // sorted highest first), so the top scorer is 1st, the next total is 2nd, and so on.
    const distinct = [...new Set(list.map((e) => e.totalPoints))];
    return list.map((e) => ({ ...e, rank: distinct.indexOf(e.totalPoints) + 1 }));
  }, [entries, tab]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? ranked.filter((e) => e.fullName.toLowerCase().includes(q) || String(e.memberNo).includes(q)) : ranked),
    [ranked, q],
  );

  const select = (next: Tab) => {
    setTab(next);
    setExpanded(false);
    setOpenId(null);
  };

  const searching = q.length > 0;
  const visible = searching || expanded ? filtered : filtered.slice(0, TOP_N);

  return (
    <div className={cn("lb", tab !== "all" && "lb--compact")}>
      <div className="lb__stats">
        <div className="lb__stat">
          <Icon name="users" className="size-5 lb__stat-icon" />
          <span className="lb__stat-num">{stats.members}</span>
          <span className="lb__stat-label">{t("statMembers")}</span>
        </div>
        <div className="lb__stat">
          <Icon name="sparkles" className="size-5 lb__stat-icon" />
          <span className="lb__stat-num">{stats.totalPoints}</span>
          <span className="lb__stat-label">{t("statPoints")}</span>
        </div>
        <div className="lb__stat">
          <Icon name="calendar" className="size-5 lb__stat-icon" />
          <span className="lb__stat-num">{stats.lessons}</span>
          <span className="lb__stat-label">{t("statLessons")}</span>
        </div>
      </div>

      <div className="lb__controls">
        <div className="lb__tabs" role="tablist" aria-label={t("field")}>
          <button type="button" role="tab" aria-selected={tab === "all"} className={cn("lb__tab", tab === "all" && "is-active")} onClick={() => select("all")}>
            {t("all")}
            <span className="lb__tab-count">{fieldCounts.all}</span>
          </button>
          {FIELDS.map((f) => (
            <button key={f} type="button" role="tab" aria-selected={tab === f} className={cn("lb__tab", tab === f && "is-active")} onClick={() => select(f)}>
              {t(`fields.${f}`)}
              <span className="lb__tab-count">{fieldCounts[f]}</span>
            </button>
          ))}
        </div>
        <div className="lb__search">
          <Icon name="search" className="size-4 lb__search-icon" />
          <input
            type="search"
            className="lb__search-input"
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t("search")}
          />
        </div>
      </div>

      {!anyPoints ? (
        <p className="lb__empty">{t("emptyAll")}</p>
      ) : visible.length === 0 ? (
        <p className="lb__empty">{searching ? t("noResults") : t("empty")}</p>
      ) : (
        <>
          <ol className="lb__list">
            {visible.map((e) => {
              const history = historyByMember.get(e.memberId) ?? [];
              const hasHistory = history.length > 0;
              const open = openId === e.memberId;
              const panelId = `${baseId}-${e.memberId}`;
              const cells = (
                <>
                  <span className={cn("lb__rank", e.rank <= 3 && `is-top-${e.rank}`)} aria-hidden="true">
                    {e.rank}
                  </span>
                  <span className="lb__avatar" style={{ "--hue": avatarHue(e.memberNo) } as CSSProperties} aria-hidden="true">
                    {initials(e.fullName)}
                  </span>
                  <span className="lb__person">
                    <span className="lb__name">{e.fullName}</span>
                    <span className="lb__id">#{e.memberNo}</span>
                  </span>
                  {tab === "all" && <span className="lb__field">{t(`fields.${e.field}`)}</span>}
                  <span className="lb__points">
                    <span className="lb__points-num">{e.totalPoints}</span>
                    <span className="lb__points-unit">{t("pointsUnit")}</span>
                  </span>
                  {hasHistory && (
                    <span className="lb__hint">
                      <span className="lb__hint-text">{t("details")}</span>
                      <Icon name="chevronDown" className={cn("lb__chev", open && "is-open")} />
                    </span>
                  )}
                </>
              );
              return (
                <li key={e.memberId} className={cn("lb__item", e.rank === 1 && "is-champion", e.rank <= 3 && `is-top-${e.rank}`)}>
                  {hasHistory ? (
                    <button type="button" className="lb__row lb__row--toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenId((id) => (id === e.memberId ? null : e.memberId))}>
                      {cells}
                    </button>
                  ) : (
                    <div className="lb__row">{cells}</div>
                  )}
                  {hasHistory && open && (
                    <div className="lb__detail" id={panelId}>
                      <div className="lb__detail-meta">
                        <span className="lb__detail-tag">
                          <span className="lb__detail-label">{t("field")}:</span> {t(`fields.${e.field}`)}
                        </span>
                        {e.major && (
                          <span className="lb__detail-tag">
                            <span className="lb__detail-label">{t("major")}:</span> {e.major}
                          </span>
                        )}
                      </div>
                      <ul className="lb__detail-list">
                        {history.map((h) => (
                          <li key={h.id} className="lb__detail-row">
                            <span className="lb__detail-date">{formatDate(h.awardedAt)}</span>
                            <span className="lb__detail-reason">{h.reason ?? "—"}</span>
                            <span className="lb__detail-points">{h.points > 0 ? `+${h.points}` : h.points}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {!searching && filtered.length > TOP_N && (
            <button type="button" className="lb__more" onClick={() => setExpanded((v) => !v)}>
              {expanded ? t("showLess") : t("showAll")}
            </button>
          )}
        </>
      )}
    </div>
  );
}
