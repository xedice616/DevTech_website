import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/lib/format";
import type { Attendance } from "@/lib/members/attendance";

/** Lessons and events the member came to, newest first, one row each. */
export function AttendanceLine({ items, empty }: { items: Attendance[]; empty: string }) {
  const t = useTranslations();
  const locale = useLocale();
  if (items.length === 0) {
    return (
      <div className="visits visits--empty">
        <p>{empty}</p>
      </div>
    );
  }
  return (
    <ol className="visits">
      {items.map((item) => (
        <li key={item.id} data-kind={item.kind}>
          <p className="visit__meta">
            <strong>{t(`attendance.kind.${item.kind}`)}</strong>
            {item.date && <time dateTime={item.date}>{formatDate(item.date, locale)}</time>}
          </p>
          <h3 className="visit__title">{item.title ?? t(`attendance.kind.${item.kind}`)}</h3>
          {(item.field || item.points > 0) && (
            <p className="visit__more">
              {item.field && <span>{t(`leaderboard.fields.${item.field}`)}</span>}
              {item.points > 0 && <span>{t("attendance.points", { points: item.points })}</span>}
            </p>
          )}
          {item.certificateId && (
            <Link href={`/${locale}/sertifikat/${item.certificateId}`} className="link" aria-label={t("attendance.certificateFor", { title: item.title ?? "" })}>
              {t("attendance.certificate")}
            </Link>
          )}
        </li>
      ))}
    </ol>
  );
}
