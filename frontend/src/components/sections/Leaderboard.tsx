"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Icon } from "@/components/ui/Icon";
import type { LeaderboardEntry, MemberField, PointLogEntry } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { MEMBER_FIELDS } from "@/lib/members/fields";
import { rank, type RankedMember } from "@/lib/members/ranking";

type Board = "all" | MemberField;

/**
 * One board for everyone and one per field, searchable by name or member number. Each name opens the member's history
 * (when, what for, how many points) and leads to their profile. Members without points are listed after the places.
 */
export function Leaderboard({ entries, log, locale }: { entries: LeaderboardEntry[]; log: PointLogEntry[]; locale: string }) {
  const t = useTranslations("leaderboard");
  const baseId = useId();
  const [board, setBoard] = useState<Board>("all");
  const [everyone, setEveryone] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const { places, waiting } = useMemo(() => rank(entries, log, board), [entries, log, board]);
  const earners = (field: MemberField) => new Set(log.filter((l) => l.field === field).map((l) => l.memberId)).size;
  /** A field gets its own board once somebody has earned points in it. */
  const boards = MEMBER_FIELDS.filter((field) => earners(field) > 0);

  const needle = query.trim().toLocaleLowerCase("az");
  const matches = (member: RankedMember) =>
    !needle || member.fullName.toLocaleLowerCase("az").includes(needle) || String(member.memberNo).includes(needle);
  const shown = places.map((p) => ({ ...p, members: p.members.filter(matches) })).filter((p) => p.members.length > 0);
  const rest = needle || everyone ? waiting.filter(matches) : [];

  const row = (member: RankedMember) => (
    <Member
      key={member.memberId}
      member={member}
      history={log.filter((l) => l.memberId === member.memberId)}
      open={openId === member.memberId}
      panelId={`${baseId}-${member.memberNo}`}
      locale={locale}
      onToggle={() => setOpenId((id) => (id === member.memberId ? null : member.memberId))}
    />
  );

  return (
    <>
      <div role="group" aria-label={t("field")} className="chips">
        {(["all", ...boards] as const).map((key) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-pressed={board === key}
            onClick={() => {
              setBoard(key);
              setOpenId(null);
            }}
          >
            {key === "all" ? t("all") : t(`fields.${key}`)} <small>{key === "all" ? entries.length : earners(key)}</small>
          </button>
        ))}
      </div>
      <label className="find">
        <Icon name="search" className="size-5" />
        <span className="sr-only">{t("search")}</span>
        <input type="search" placeholder={t("search")} value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>

      {shown.length === 0 && rest.length === 0 && (
        <p className="py-10 text-fg-muted">{needle ? t("noResults") : board === "all" ? t("emptyAll") : t("empty")}</p>
      )}

      {shown.length > 0 && (
        <ol className="places">
          {shown.map((p) => (
            <li key={p.place} className="place">
              <p className="place__no narrow">
                <span className="sr-only">{t("rank")} </span>
                {p.place}
              </p>
              <div className="place__in">
                <p className="place__points">
                  {p.points} {t("pointsUnit")}
                </p>
                <ul className={p.members.length > 1 ? "place__many" : "place__one"}>{p.members.map(row)}</ul>
              </div>
            </li>
          ))}
        </ol>
      )}

      {rest.length > 0 && (
        <div className="waiting">
          <h3 className="font-semibold">{t("waiting")}</h3>
          <ul>{rest.map(row)}</ul>
        </div>
      )}

      {board === "all" && !needle && waiting.length > 0 && (
        <button type="button" className={buttonClasses({ variant: "secondary", className: "mt-8" })} aria-expanded={everyone} onClick={() => setEveryone((v) => !v)}>
          {everyone ? t("showLess") : t("showEveryone", { count: entries.length })}
        </button>
      )}
    </>
  );
}

function Member({ member, history, open, panelId, locale, onToggle }: {
  member: RankedMember;
  history: PointLogEntry[];
  open: boolean;
  panelId: string;
  locale: string;
  onToggle: () => void;
}) {
  const t = useTranslations("leaderboard");
  return (
    <li className="member">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        <strong>{member.fullName}</strong>
        <span>
          #{member.memberNo}, {t(`fields.${member.field}`)}
        </span>
      </button>
      <div id={panelId} className="member__more" hidden={!open}>
        {member.major && (
          <p>
            {t("major")}: {member.major}
          </p>
        )}
        {history.length > 0 && (
          <ul>
            {history.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.points > 0 ? `+${entry.points}` : entry.points}</strong> {entry.reason ?? (entry.field ? t(`fields.${entry.field}`) : "")}
                <span>{formatDate(entry.awardedAt, locale)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link href={`/${locale}/uzv/${member.memberNo}`} className="link">
          {t("profile")}
        </Link>
      </div>
    </li>
  );
}
