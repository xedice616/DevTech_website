import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Person } from "@/lib/api/types";
import { SectionEmpty, SectionUnavailable } from "./shared";
import { TeamSlices } from "./TeamSlices";

/** #team: the core team as slanted slices of light, one open at a time. */
export function TeamSection({ result }: { result: ApiResult<Person[]> }) {
  const t = useTranslations("team");
  const locale = useLocale();
  return (
    <Section id="team" surface="ice" className="team">
      <div className="team__top">
        <h2 id="team-heading" className="team__title wide text-h1">
          {t("title")}
        </h2>
        <p className="lead">{t("intro")}</p>
      </div>
      {!result.ok ? <SectionUnavailable /> : result.data.length === 0 ? <SectionEmpty message={t("empty")} /> : <TeamSlices people={result.data} pageLocale={locale} />}
    </Section>
  );
}
