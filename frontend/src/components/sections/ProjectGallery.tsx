"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import type { Project } from "@/lib/api/types";
import { isExternalImage } from "@/lib/images";
import { hasProjectVisual, ProjectVisual } from "./ProjectVisual";
import { ExternalLink } from "./shared";

const VISIBLE_TECH = 3;

/**
 * Project cards and the details dialog (UX-WIREFRAMES §7). A premium, minimal portfolio grid: each card
 * carries a themed cover illustration, a sequence number, the title, a short summary and tech tags. The card
 * is not clickable as a whole — its "View details" button opens a native <dialog> (focus trap, Esc, focus
 * returns to the button) with the full problem / solution / stack / stage breakdown.
 */
export function ProjectGallery({ projects, pageLocale }: { projects: Project[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const current = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <>
      <ol className="projects">
        {projects.map((project, i) => {
          const extra = project.techStack.length - VISIBLE_TECH;
          const number = String(i + 1).padStart(2, "0");
          return (
            <li key={project.slug}>
              <article className="project" data-visual={project.visualKey ?? undefined} lang={project.locale !== pageLocale ? project.locale : undefined}>
                <div className="project__cover">
                  <Cover project={project} />
                  <span className="project__no" aria-hidden="true">{number}</span>
                </div>
                <div className="project__body">
                  <div className="project__head">
                    <h3 className="project__title">{project.title}</h3>
                    <span className="project__status" data-status={project.status}>
                      {t(`enums.projectStatus.${project.status}`)}
                    </span>
                  </div>
                  {project.summary && <p className="project__summary">{project.summary}</p>}
                  {project.techStack.length > 0 && (
                    <ul className="project__tags" aria-label={t("projects.techTitle")}>
                      {project.techStack.slice(0, VISIBLE_TECH).map((tech) => (
                        <li key={tech}>
                          <Badge tone="outline">{tech}</Badge>
                        </li>
                      ))}
                      {extra > 0 && (
                        <li>
                          <Badge tone="neutral">{t("projects.more", { count: extra })}</Badge>
                        </li>
                      )}
                    </ul>
                  )}
                  <button
                    type="button"
                    className="project__open"
                    aria-label={t("projects.detailsFor", { title: project.title })}
                    data-mascot-react="curious"
                    onClick={() => setOpenSlug(project.slug)}
                  >
                    {t("projects.details")}
                    <Icon name="arrowUpRight" className="size-4" />
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.title ?? ""} closeLabel={t("a11y.close")}>
        {current && (
          <div className="project-detail" lang={current.locale !== pageLocale ? current.locale : undefined}>
            <div className="project-detail__cover" data-visual={current.visualKey ?? undefined}>
              <Cover project={current} />
            </div>

            <div className="project-detail__stage">
              <span className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("projects.stageTitle")}</span>
              <span className="project__status" data-status={current.status}>
                {t(`enums.projectStatus.${current.status}`)}
              </span>
            </div>

            {current.summary && <p className="project-detail__lead">{current.summary}</p>}

            {current.problem && (
              <section className="project-detail__block">
                <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("projects.problemTitle")}</h3>
                <p className="whitespace-pre-line leading-relaxed text-fg-muted">{current.problem}</p>
              </section>
            )}

            {current.solution && (
              <section className="project-detail__block">
                <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("projects.solutionTitle")}</h3>
                <p className="whitespace-pre-line leading-relaxed text-fg-muted">{current.solution}</p>
              </section>
            )}

            {current.description && <p className="whitespace-pre-line leading-relaxed text-fg">{current.description}</p>}

            {current.techStack.length > 0 && (
              <section className="project-detail__block">
                <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("projects.techTitle")}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {current.techStack.map((tech) => (
                    <li key={tech}>
                      <Badge tone="brand">{tech}</Badge>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(current.repoUrl || current.liveUrl) && (
              <div className="flex flex-wrap gap-3">
                {current.repoUrl && (
                  <ExternalLink href={current.repoUrl} className={buttonClasses({ variant: "secondary" })}>
                    <Icon name="github" className="size-4.5" />
                    {t("projects.repo")}
                  </ExternalLink>
                )}
                {current.liveUrl && (
                  <ExternalLink href={current.liveUrl} className={buttonClasses()}>
                    {t("projects.live")}
                    <Icon name="arrowUpRight" className="size-4" />
                  </ExternalLink>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}

function Cover({ project }: { project: Project }) {
  if (project.coverImageUrl) {
    return (
      <Image
        src={project.coverImageUrl}
        alt=""
        fill
        unoptimized={isExternalImage(project.coverImageUrl)}
        sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
        className="object-cover"
      />
    );
  }
  if (hasProjectVisual(project.visualKey)) {
    return <ProjectVisual kind={project.visualKey} />;
  }
  const monogram = project.title
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .slice(0, 2)
    .toLocaleUpperCase(project.locale);
  return (
    <div className="project__plate" aria-hidden="true">
      <span className="project__monogram">{monogram}</span>
    </div>
  );
}
