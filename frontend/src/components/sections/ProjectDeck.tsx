"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import type { Project } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { hasProjectVisual, ProjectVisual } from "./ProjectVisual";
import { ExternalLink } from "./shared";

/** Each folder has its own surface, so the deck reads as a stack rather than one long panel. */
const SURFACES = ["surface-hour folder--hour", "surface-ice folder--signal", "surface-dark folder--dusk"] as const;

/**
 * Folders with slanted tabs. On a wide screen each one sticks below the header and the next slides over it, leaving
 * every tab readable; on small or short screens they simply follow one another. The button opens the full story:
 * problem, solution, stage and stack.
 */
export function ProjectDeck({ projects, pageLocale }: { projects: Project[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const current = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <>
      <ol className="deck">
        {projects.map((project, i) => (
          <li key={project.slug} className={cn("folder", SURFACES[i % SURFACES.length])} style={{ "--i": i % 3 } as CSSProperties}>
            <article lang={project.locale !== pageLocale ? project.locale : undefined}>
              <p className="folder__tab" aria-hidden="true">
                <span>{project.title}</span>
              </p>
              <div className="folder__body">
                <div className="folder__text">
                  <p className="lit">{t(`enums.projectStatus.${project.status}`)}</p>
                  <h3 className="wide text-h2">{project.title}</h3>
                  {project.summary && <p className="folder__summary">{project.summary}</p>}
                  {project.techStack.length > 0 && <p className="folder__tech">{project.techStack.join(", ")}</p>}
                  <button
                    type="button"
                    className={buttonClasses({ variant: "secondary", className: "mt-6" })}
                    aria-label={t("projects.detailsFor", { title: project.title })}
                    onClick={() => setOpenSlug(project.slug)}
                  >
                    {t("projects.details")}
                    <Icon name="arrowRight" className="size-4" />
                  </button>
                </div>
                <div className="folder__art">
                  <Cover project={project} />
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.title ?? ""} closeLabel={t("a11y.close")}>
        {current && (
          <div className="flex flex-col gap-7" lang={current.locale !== pageLocale ? current.locale : undefined}>
            <p className="flex flex-wrap items-baseline gap-x-3 text-fg-muted">
              {t("projects.stageTitle")}
              <strong className="text-fg">{t(`enums.projectStatus.${current.status}`)}</strong>
            </p>
            {current.summary && <p className="text-lead">{current.summary}</p>}
            <Part title={t("projects.problemTitle")} text={current.problem} />
            <Part title={t("projects.solutionTitle")} text={current.solution} />
            {current.description && <p className="whitespace-pre-line">{current.description}</p>}
            <Part title={t("projects.techTitle")} text={current.techStack.join(", ")} />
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

function Part({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <section>
      <h3 className="text-h4 font-semibold">{title}</h3>
      <p className="mt-1.5 whitespace-pre-line text-fg-muted">{text}</p>
    </section>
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
        sizes="(min-width: 64rem) 55vw, 100vw"
        className="object-cover"
      />
    );
  }
  if (hasProjectVisual(project.visualKey)) return <ProjectVisual kind={project.visualKey} />;
  return (
    <span className="folder__monogram wide" aria-hidden="true">
      {project.title.replace(/^[^\p{L}\p{N}]+/u, "").slice(0, 2)}
    </span>
  );
}
