import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, LeaderboardEntry, PointLogEntry } from "@/lib/api/types";
import { SectionUnavailable } from "./shared";
import { Leaderboard } from "./Leaderboard";

/**
 * #leaderboard — the members ranking. Mentors award points from the admin panel; this section reads the public
 * leaderboard view (names + points, never emails) and shows an overall board plus one per learning field. Each
 * member can be expanded to see when and why they earned their points (from the public point log).
 */
export function LeaderboardSection({
  result,
  log,
  index,
}: {
  result: ApiResult<LeaderboardEntry[]>;
  log: ApiResult<PointLogEntry[]>;
  index: number;
}) {
  const t = useTranslations("leaderboard");
  return (
    <Section
      id="leaderboard"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      surface="light"
      index={index}
      sticker="sparkle"
    >
      {!result.ok ? <SectionUnavailable /> : <Leaderboard entries={result.data} log={log.ok ? log.data : []} />}
    </Section>
  );
}
