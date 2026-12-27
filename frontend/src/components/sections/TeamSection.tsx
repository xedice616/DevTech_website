import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Person } from "@/lib/api/types";
import { SectionEmpty, SectionUnavailable } from "./shared";
import { TeamGrid } from "./TeamGrid";

/** #team: the people who run the community. */
export function TeamSection({ result }: { result: ApiResult<Person[]> }) {
  const t = useTranslations("team");
  const locale = useLocale();
  return (
    <Section id="team" surface="ice" className="team">
      <h2 id="team-heading" className="wide text-h2">
        {t("title")}
      </h2>
      {!result.ok ? <SectionUnavailable /> : result.data.length === 0 ? <SectionEmpty message={t("empty")} /> : <TeamGrid people={result.data} pageLocale={locale} />}
    </Section>
  );
}
