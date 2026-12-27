import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Project } from "@/lib/api/types";
import { ProjectTabs } from "./ProjectTabs";
import { SectionEmpty, SectionUnavailable } from "./shared";

/** #projects: what members are building. One project is open at a time, so the section keeps its size as they add up. */
export function ProjectsSection({ result }: { result: ApiResult<Project[]> }) {
  const t = useTranslations("projects");
  const locale = useLocale();
  return (
    <Section id="projects" surface="night" className="projects">
      <h2 id="projects-heading" className="wide text-h2">
        {t("title")}
      </h2>
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <ProjectTabs projects={result.data} pageLocale={locale} />
      )}
    </Section>
  );
}
