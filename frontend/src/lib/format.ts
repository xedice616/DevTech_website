/** Date helpers for API dates (`yyyy-mm-dd`, no time zone). Dates are read and formatted in UTC so a calendar
 * date never shifts by a day with the server's or visitor's time zone. */

/**
 * Azerbaijani month names are written out here: some Chrome builds ship without Azerbaijani date data and would print
 * "2026 M12 20", which is also different from the server's HTML.
 */
const AZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
const AZ_MONTHS_SHORT = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"];

/** English uses day-month-year order (en-GB), like Azerbaijani, so both languages read the same way. */
function monthName(date: Date, locale: string, style: "long" | "short"): string {
  if (locale === "az") return (style === "long" ? AZ_MONTHS : AZ_MONTHS_SHORT)[date.getUTCMonth()] ?? "";
  return new Intl.DateTimeFormat("en-GB", { month: style, timeZone: "UTC" }).format(date);
}

function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "15 October 2026" / "15 oktyabr 2026". Returns null for a missing or malformed date. */
export function formatDate(iso: string | null | undefined, locale: string): string | null {
  const date = iso ? parseIsoDate(iso) : null;
  if (!date) return null;
  return `${date.getUTCDate()} ${monthName(date, locale, "long")} ${date.getUTCFullYear()}`;
}

/** Parts for a calendar-style date block: day number, short month, year. */
export function dateParts(iso: string | null | undefined, locale: string): { day: string; month: string; year: string } | null {
  const date = iso ? parseIsoDate(iso) : null;
  if (!date) return null;
  return { day: String(date.getUTCDate()), month: monthName(date, locale, "short"), year: String(date.getUTCFullYear()) };
}

/** Today as `yyyy-mm-dd` in UTC. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** An activity is "Upcoming" when its date is after today (PRODUCT-STRATEGY §7.4). ISO dates compare as strings. */
export function isUpcoming(iso: string | null | undefined, today: string): boolean {
  return Boolean(iso && parseIsoDate(iso) && iso > today);
}
