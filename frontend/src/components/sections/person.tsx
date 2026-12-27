import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Portrait } from "@/components/ui/Portrait";
import type { Person } from "@/lib/api/types";
import { ExternalLink } from "./shared";

const LINKS = [
  { field: "linkedinUrl", icon: "linkedin", label: "linkedin" },
  { field: "githubUrl", icon: "github", label: "github" },
  { field: "instagramUrl", icon: "instagram", label: "instagram" },
  { field: "websiteUrl", icon: "globe", label: "website" },
] as const satisfies readonly { field: keyof Person; icon: IconName; label: string }[];

/** The person's own links as icons with full accessible names. */
export function PersonLinks({ person }: { person: Person }) {
  const t = useTranslations("people");
  const links = LINKS.filter(({ field }) => person[field]);
  if (links.length === 0) return null;
  return (
    <ul className="flex">
      {links.map(({ field, icon, label }) => (
        <li key={field}>
          <ExternalLink href={person[field]!} label={t(label, { name: person.fullName })} className="icon-link">
            <Icon name={icon} className="size-5" />
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}

/** The full biography, or null when the field only holds a placeholder such as "...". */
export function biography(person: Person): string | null {
  return person.bio && /\p{L}{2}/u.test(person.bio) ? person.bio : null;
}

/** Dialog content: portrait, role, biography and links. */
export function PersonStory({ person, pageLocale }: { person: Person; pageLocale: string }) {
  return (
    <div className="flex flex-col gap-6" lang={person.locale !== pageLocale ? person.locale : undefined}>
      <div className="flex items-center gap-5">
        <Portrait name={person.fullName} src={person.photoUrl} sizes="96px" className="size-24 shrink-0" />
        <div>
          <p className="font-semibold">{person.roleTitle}</p>
          {person.organization && <p className="text-fg-muted">{person.organization}</p>}
        </div>
      </div>
      <p className="whitespace-pre-line leading-relaxed">{biography(person) ?? person.summary}</p>
      <PersonLinks person={person} />
    </div>
  );
}
