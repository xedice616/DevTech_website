import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, LeaderboardEntry, PointLogEntry } from "@/lib/api/types";
import { Leaderboard } from "./Leaderboard";
import { SectionUnavailable } from "./shared";

/**
 * #leaderboard: brightness is points. Every member is one dot beside the heading, lit as soon as they earn a point;
 * the places are on the right. Reads the public views only (names and points, never emails).
 */
export function LeaderboardSection({ result, log }: { result: ApiResult<LeaderboardEntry[]>; log: ApiResult<PointLogEntry[]> }) {
  const t = useTranslations("leaderboard");
  const locale = useLocale();
  const members = result.ok ? result.data : [];
  const total = members.reduce((sum, member) => sum + member.totalPoints, 0);
  return (
    <Section id="leaderboard" surface="day" className="ranking">
      <div className="grid-12">
        <div className="ranking__side">
          <h2 id="leaderboard-heading" className="wide text-h1">
            {t("title")}
          </h2>
          <p className="lead mt-5">{t("intro")}</p>
          {members.length > 0 && (
            <>
              <div className="dots" aria-hidden="true" data-lights="dots">
                {members.map((member) => (
                  <i key={member.memberId} data-on={member.totalPoints > 0} />
                ))}
              </div>
              <p className="mt-4 text-fg-muted">{t("dots", { members: members.length, points: total })}</p>
            </>
          )}
        </div>
        <div className="ranking__board">
          {!result.ok ? <SectionUnavailable /> : <Leaderboard entries={members} log={log.ok ? log.data : []} locale={locale} />}
        </div>
      </div>
    </Section>
  );
}
