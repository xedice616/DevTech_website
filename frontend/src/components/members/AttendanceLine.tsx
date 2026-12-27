import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { formatDate } from "@/lib/format";
import type { Attendance } from "@/lib/members/attendance";

/** Lessons and events on one wire, newest first: every one the member came to is a lit lamp. */
export function AttendanceLine({ items, empty }: { items: Attendance[]; empty: string }) {
  const t = useTranslations();
  const locale = useLocale();
  if (items.length === 0) {
    return (
      <div className="wire wire--empty">
        <p>{empty}</p>
      </div>
    );
  }
  return (
    <ol className="wire">
      {items.map((item) => (
        <li key={item.id} data-kind={item.kind}>
          <p className="wire__meta">
            <strong>{t(`attendance.kind.${item.kind}`)}</strong>
            {item.date && <time dateTime={item.date}>{formatDate(item.date, locale)}</time>}
          </p>
          <h3 className="wide text-h3">{item.title ?? t(`attendance.kind.${item.kind}`)}</h3>
          {(item.field || item.points > 0) && (
            <p className="wire__more">
              {item.field && <span>{t(`leaderboard.fields.${item.field}`)}</span>}
              {item.points > 0 && <span>{t("attendance.points", { points: item.points })}</span>}
            </p>
          )}
          {item.certificateId && (
            <Link href={`/${locale}/sertifikat/${item.certificateId}`} className="link" aria-label={t("attendance.certificateFor", { title: item.title ?? "" })}>
              {t("attendance.certificate")}
              <Icon name="arrowRight" className="size-4" />
            </Link>
          )}
        </li>
      ))}
    </ol>
  );
}
