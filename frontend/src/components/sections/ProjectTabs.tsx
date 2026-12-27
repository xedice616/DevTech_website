"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Icon } from "@/components/ui/Icon";
import { Tabs } from "@/components/ui/Tabs";
import type { Project } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { ExternalLink } from "./shared";

/** Project names on one side, the chosen project on the other: the problem, the solution, the stack and the links. */
export function ProjectTabs({ projects, pageLocale }: { projects: Project[]; pageLocale: string }) {
  const t = useTranslations("projects");
  return (
    <Tabs
      label={t("title")}
      vertical
      classes={{ root: "works", list: "works__list", tab: "works__tab", panel: "works__panel surface-ice" }}
      items={projects.map((project) => ({
        id: project.slug,
        label: <span lang={project.locale !== pageLocale ? project.locale : undefined}>{project.title}</span>,
        content: <ProjectPanel project={project} pageLocale={pageLocale} />,
      }))}
    />
  );
}

function ProjectPanel({ project, pageLocale }: { project: Project; pageLocale: string }) {
  const t = useTranslations();
  const solution = project.solution ?? project.summary;
  return (
    <article lang={project.locale !== pageLocale ? project.locale : undefined}>
      {project.coverImageUrl && (
        <div className="works__cover">
          <Image src={project.coverImageUrl} alt="" fill unoptimized={isExternalImage(project.coverImageUrl)} sizes="(min-width: 64rem) 60vw, 100vw" />
        </div>
      )}
      <header>
        <h3 className="wide text-h3">{project.title}</h3>
        <p>
          {t(`enums.projectStatus.${project.status}`)}
          {project.year && `, ${project.year}`}
        </p>
      </header>
      <Part title={t("projects.problemTitle")} text={project.problem} half />
      <Part title={t("projects.solutionTitle")} text={solution} half />
      {project.description && <p className="whitespace-pre-line">{project.description}</p>}
      <Part title={t("projects.techTitle")} text={project.techStack.join(", ")} />
      {(project.repoUrl || project.liveUrl) && (
        <div className="flex flex-wrap gap-3">
          {project.repoUrl && (
            <ExternalLink href={project.repoUrl} className={buttonClasses({ variant: "secondary" })}>
              <Icon name="github" className="size-4.5" />
              {t("projects.repo")}
            </ExternalLink>
          )}
          {project.liveUrl && (
            <ExternalLink href={project.liveUrl} className={buttonClasses()}>
              {t("projects.live")}
              <Icon name="arrowUpRight" className="size-4" />
            </ExternalLink>
          )}
        </div>
      )}
    </article>
  );
}

function Part({ title, text, half }: { title: string; text: string | null; half?: boolean }) {
  if (!text) return null;
  return (
    <section className={cn("works__part", half && "works__part--half")}>
      <h4>{title}</h4>
      <p className="whitespace-pre-line">{text}</p>
    </section>
  );
}
