import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Person } from "@/lib/api/types";
import { SpeakerDirectory } from "./SpeakerDirectory";
import { ContactLink, SectionEmpty, SectionUnavailable } from "./shared";

/** #mentors: mentors and speakers as a directory, name first. */
export function MentorsSection({ result }: { result: ApiResult<Person[]> }) {
  const t = useTranslations("mentors");
  const locale = useLocale();
  return (
    <Section id="mentors" surface="ice" className="mentors">
      <div className="grid-12">
        <div className="mentors__side">
          <h2 id="mentors-heading" className="wide text-h2">
            {t("title")}
          </h2>
          <p className="lead mt-4">{t("intro")}</p>
          <ContactLink subject={t("subject")} className="mt-3">
            {t("cta")}
          </ContactLink>
        </div>
        <div className="mentors__list">
          {!result.ok ? <SectionUnavailable /> : result.data.length === 0 ? <SectionEmpty message={t("empty")} /> : <SpeakerDirectory people={result.data} pageLocale={locale} />}
        </div>
      </div>
    </Section>
  );
}
