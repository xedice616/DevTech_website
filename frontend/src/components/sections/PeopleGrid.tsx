"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Person } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { ExternalLink } from "./shared";

type Variant = "team" | "mentors";

const LINKS: { field: "linkedinUrl" | "githubUrl" | "instagramUrl" | "websiteUrl"; icon: IconName; label: "linkedin" | "github" | "instagram" | "website" }[] = [
  { field: "linkedinUrl", icon: "linkedin", label: "linkedin" },
  { field: "githubUrl", icon: "github", label: "github" },
  { field: "instagramUrl", icon: "instagram", label: "instagram" },
  { field: "websiteUrl", icon: "globe", label: "website" },
];

/**
 * #team and #mentors (UX-WIREFRAMES §6). Each person is a separate card; the chair is highlighted in a wide
 * "featured" card above the grid. An "Ətraflı / Details" button opens a modal (focus trap, Esc, focus return) with
 * the person's full bio and links. The team section shows `reserved` "coming soon" placeholder cards at the end for
 * members not yet announced. No photo → initials, never a stock face.
 */
export function PeopleGrid({
  people,
  variant,
  pageLocale,
  reserved = 0,
}: {
  people: Person[];
  variant: Variant;
  pageLocale: string;
  reserved?: number;
}) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const current = people.find((p) => p.slug === openSlug) ?? null;

  const featured = variant === "team" ? people.find((p) => p.featured) ?? null : null;
  const rest = featured ? people.filter((p) => p.slug !== featured.slug) : people;
  const showCategory = variant === "mentors";

  return (
    <>
      {featured && (
        <FeaturedCard person={featured} pageLocale={pageLocale} onOpen={() => setOpenSlug(featured.slug)} />
      )}

      <ul className={cn("people", variant === "mentors" && "people--mentors")}>
        {rest.map((person) => (
          <li key={person.slug}>
            <PersonCard person={person} showCategory={showCategory} pageLocale={pageLocale} onOpen={() => setOpenSlug(person.slug)} />
          </li>
        ))}
        {Array.from({ length: reserved }).map((_, i) => (
          <li key={`reserved-${i}`}>
            <ComingSoonCard />
          </li>
        ))}
      </ul>

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.fullName ?? ""} closeLabel={t("a11y.close")}>
        {current && <PersonDetail person={current} pageLocale={pageLocale} showCategory={showCategory} />}
      </Dialog>
    </>
  );
}

function DetailButton({ name, onOpen }: { name: string; onOpen: () => void }) {
  const t = useTranslations();
  return (
    <button
      type="button"
      className={buttonClasses({ variant: "secondary", className: "person__open" })}
      aria-label={t("people.detailsFor", { name })}
      data-mascot-react="curious"
      onClick={onOpen}
    >
      {t("people.details")}
      <Icon name="arrowUpRight" className="size-4" />
    </button>
  );
}

function CardLinks({ person }: { person: Person }) {
  const t = useTranslations();
  const links = LINKS.filter(({ field }) => person[field]);
  if (links.length === 0) return null;
  return (
    <ul className="person__links">
      {links.map(({ field, icon, label }) => (
        <li key={field}>
          <ExternalLink href={person[field]!} label={t(`people.${label}`, { name: person.fullName })} className="icon-link">
            <Icon name={icon} className="size-4.5" />
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}

function FeaturedCard({ person, pageLocale, onOpen }: { person: Person; pageLocale: string; onOpen: () => void }) {
  const t = useTranslations();
  const lead = person.summary ?? person.bio?.split("\n\n")[0];
  return (
    <article className="person person--featured" lang={person.locale !== pageLocale ? person.locale : undefined}>
      <div className="person__photo person__photo--lg">
        <Avatar name={person.fullName} src={person.photoUrl} size="lg" className="person__avatar person__avatar--lg" />
      </div>
      <div className="person__featured-body">
        <Badge tone="brand" className="person__badge">
          {t("people.chair")}
        </Badge>
        <h3 className="person__name person__name--lg">{person.fullName}</h3>
        <p className="person__role">{person.roleTitle}</p>
        {lead && <p className="person__lead">{lead}</p>}
        <div className="person__actions">
          <DetailButton name={person.fullName} onOpen={onOpen} />
          <CardLinks person={person} />
        </div>
      </div>
    </article>
  );
}

function PersonCard({
  person,
  showCategory,
  pageLocale,
  onOpen,
}: {
  person: Person;
  showCategory: boolean;
  pageLocale: string;
  onOpen: () => void;
}) {
  const t = useTranslations();
  return (
    <article className="person" lang={person.locale !== pageLocale ? person.locale : undefined}>
      <div className="person__photo">
        <Avatar name={person.fullName} src={person.photoUrl} size="lg" className="person__avatar" />
      </div>
      {showCategory && (
        <Badge tone="brand" className="person__badge">
          {t(`enums.personCategory.${person.category}`)}
        </Badge>
      )}
      <h3 className="person__name">{person.fullName}</h3>
      <p className="person__role">{person.roleTitle}</p>
      {showCategory && person.organization && <p className="person__org">{person.organization}</p>}
      <div className="person__actions">
        <DetailButton name={person.fullName} onOpen={onOpen} />
        <CardLinks person={person} />
      </div>
    </article>
  );
}

function ComingSoonCard() {
  const t = useTranslations();
  return (
    <article className="person person--soon" aria-label={t("people.comingSoon")}>
      <span className="person__photo person__soon-avatar" aria-hidden="true">
        <Icon name="plus" className="size-6" />
      </span>
      <h3 className="person__name person__soon-name">{t("people.comingSoonName")}</h3>
      <p className="person__role">{t("people.comingSoon")}</p>
    </article>
  );
}

function PersonDetail({ person, pageLocale, showCategory }: { person: Person; pageLocale: string; showCategory: boolean }) {
  const t = useTranslations();
  const links = LINKS.filter(({ field }) => person[field]);
  return (
    <div className="flex flex-col gap-6" lang={person.locale !== pageLocale ? person.locale : undefined}>
      <div className="flex items-center gap-4">
        <Avatar name={person.fullName} src={person.photoUrl} size="lg" />
        <div>
          {person.featured ? (
            <Badge tone="brand">{t("people.chair")}</Badge>
          ) : showCategory ? (
            <Badge tone="brand">{t(`enums.personCategory.${person.category}`)}</Badge>
          ) : null}
          <p className="mt-1 text-fg-muted">{person.roleTitle}</p>
          {person.organization && <p className="text-sm text-fg-subtle">{person.organization}</p>}
        </div>
      </div>
      {person.bio && <p className="whitespace-pre-line leading-relaxed text-fg">{person.bio}</p>}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {links.map(({ field, icon, label }) => (
            <ExternalLink key={field} href={person[field]!} label={t(`people.${label}`, { name: person.fullName })} className={buttonClasses({ variant: "secondary" })}>
              <Icon name={icon} className="size-4.5" />
              {t(`people.${label}`, { name: person.fullName })}
            </ExternalLink>
          ))}
        </div>
      )}
    </div>
  );
}
