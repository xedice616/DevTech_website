import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Project } from "@/lib/api/types";
import { ProjectDeck } from "./ProjectDeck";
import { accentRich, SectionEmpty, SectionUnavailable } from "./shared";

/** #projects: what members are building, as a deck of folders that stack up while you scroll. */
export function ProjectsSection({ result }: { result: ApiResult<Project[]> }) {
  const t = useTranslations("projects");
  const locale = useLocale();
  return (
    <Section id="projects" surface="night" className="projects">
      <div className="grid-12">
        <h2 id="projects-heading" className="projects__title wide text-h1">
          {t.rich("title", { accent: accentRich })}
        </h2>
        <p className="projects__intro lead">{t("intro")}</p>
      </div>
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <ProjectDeck projects={result.data} pageLocale={locale} />
      )}
    </Section>
  );
}
