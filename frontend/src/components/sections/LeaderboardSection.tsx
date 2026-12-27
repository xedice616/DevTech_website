import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, LeaderboardEntry, PointLogEntry } from "@/lib/api/types";
import { Leaderboard } from "./Leaderboard";
import { SectionUnavailable } from "./shared";

/** #leaderboard: how points work on the left, the places on the right. Reads the public views only (names and points, never emails). */
export function LeaderboardSection({ result, log }: { result: ApiResult<LeaderboardEntry[]>; log: ApiResult<PointLogEntry[]> }) {
  const t = useTranslations("leaderboard");
  const locale = useLocale();
  return (
    <Section id="leaderboard" surface="day" className="ranking">
      <div className="grid-12">
        <div className="ranking__side">
          <h2 id="leaderboard-heading" className="wide text-h2">
            {t("title")}
          </h2>
          <p className="lead mt-4">{t("intro")}</p>
        </div>
        <div className="ranking__board">
          {!result.ok ? <SectionUnavailable /> : <Leaderboard entries={result.data} log={log.ok ? log.data : []} locale={locale} />}
        </div>
      </div>
    </Section>
  );
}
