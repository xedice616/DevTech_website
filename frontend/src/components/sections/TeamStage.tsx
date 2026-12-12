"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { initials } from "@/components/ui/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Person } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { ExternalLink } from "./shared";

const LINKS: { field: "linkedinUrl" | "githubUrl" | "instagramUrl" | "websiteUrl"; icon: IconName; label: "linkedin" | "github" | "instagram" | "website" }[] = [
  { field: "linkedinUrl", icon: "linkedin", label: "linkedin" },
  { field: "githubUrl", icon: "github", label: "github" },
  { field: "instagramUrl", icon: "instagram", label: "instagram" },
  { field: "websiteUrl", icon: "globe", label: "website" },
];

const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/**
 * #team — a cinematic "spotlight stage" (inspired by the reference the user shared). Every member is a circular
 * portrait in a rail, muted and greyscale by default; clicking one lifts it into full colour and reveals that
 * person's details in the spotlight panel above (name, role, org, a short bio and social links), with a big ghosted
 * first-name behind for depth. The chair opens selected. Each portrait is a real <button> (keyboard + aria-pressed),
 * and the panel announces changes politely, so this stays accessible while reading as a dark, editorial gallery.
 * Mentors/speakers keep the plain card grid in <PeopleGrid>; this richer treatment is for the core team only.
 */
export function TeamStage({ people, pageLocale }: { people: Person[]; pageLocale: string }) {
  const t = useTranslations();
  // Chair first, otherwise keep the content order.
  const ordered = [...people].sort((a, b) => Number(b.featured) - Number(a.featured));
  const [activeSlug, setActiveSlug] = useState(ordered[0]?.slug ?? "");
  const [expanded, setExpanded] = useState(false);
  const active = ordered.find((p) => p.slug === activeSlug) ?? ordered[0];
  const panelId = useId();

  const select = (slug: string) => {
    setActiveSlug(slug);
    setExpanded(false); // each person opens collapsed — first paragraph only
  };

  if (!active) return null;

  // Prefer the full bio when a member has one; otherwise the short summary line.
  const body = active.bio ?? active.summary ?? null;
  const paragraphs = body ? body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [];
  const hasMore = paragraphs.length > 1;
  const visibleParagraphs = expanded ? paragraphs : paragraphs.slice(0, 1);
  const links = LINKS.filter(({ field }) => active[field]);

  return (
    <div className="team-stage">
      <div
        className="team-stage__panel"
        id={panelId}
        aria-live="polite"
        lang={active.locale !== pageLocale ? active.locale : undefined}
      >
        <span className="team-stage__ghost" aria-hidden="true">
          {firstNameOf(active.fullName)}
        </span>

        <figure className="team-stage__portrait" key={active.slug}>
          {active.photoUrl ? (
            <Image
              src={active.photoUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 60vw, 320px"
              unoptimized={isExternalImage(active.photoUrl)}
              className="team-stage__img"
            />
          ) : (
            <span className="team-stage__initials" aria-hidden="true">
              {initials(active.fullName)}
            </span>
          )}
          <span className="team-stage__glow" aria-hidden="true" />
        </figure>

        <div className="team-stage__info" key={`${active.slug}-info`}>
          {active.featured && (
            <Badge tone="brand" className="team-stage__badge">
              {t("people.chair")}
            </Badge>
          )}
          <h3 className="team-stage__name">{active.fullName}</h3>
          <p className="team-stage__role">{active.roleTitle}</p>
          {active.organization && <p className="team-stage__org">{active.organization}</p>}
          {paragraphs.length > 0 && (
            <div className="team-stage__bio">
              {visibleParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {hasMore && (
                <button
                  type="button"
                  className="team-stage__more"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? t("people.showLess") : t("people.showMore")}
                  <Icon name="chevronDown" className={cn("size-4 team-stage__more-icon", expanded && "is-open")} />
                </button>
              )}
            </div>
          )}
          {links.length > 0 && (
            <ul className="team-stage__links">
              {links.map(({ field, icon, label }) => (
                <li key={field}>
                  <ExternalLink
                    href={active[field]!}
                    label={t(`people.${label}`, { name: active.fullName })}
                    className="icon-link"
                  >
                    <Icon name={icon} className="size-4.5" />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ul className="team-stage__rail" role="list">
        {ordered.map((person) => {
          const selected = person.slug === active.slug;
          return (
            <li key={person.slug}>
              <button
                type="button"
                className={cn("team-portrait", selected && "is-active")}
                aria-pressed={selected}
                aria-controls={panelId}
                aria-label={t("people.detailsFor", { name: person.fullName })}
                data-mascot-react="excited"
                onClick={() => select(person.slug)}
              >
                <span className="team-portrait__frame">
                  {person.photoUrl ? (
                    <Image
                      src={person.photoUrl}
                      alt=""
                      width={96}
                      height={96}
                      unoptimized={isExternalImage(person.photoUrl)}
                      className="team-portrait__img"
                    />
                  ) : (
                    <span className="team-portrait__initials" aria-hidden="true">
                      {initials(person.fullName)}
                    </span>
                  )}
                </span>
                <span className="team-portrait__name">{firstNameOf(person.fullName)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
