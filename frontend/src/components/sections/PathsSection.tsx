import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { DIRECTIONS } from "@/config/directions";
import type { ApiResult, Person } from "@/lib/api/types";
import { ExternalLink } from "./shared";

/**
 * #paths: the seven directions, one row each: what it is, who mentors it, and its WhatsApp group (config/directions.ts).
 * A direction without a group yet says so and is not a link. Mentor names come from the team list, so a person who was
 * renamed or removed in /admin is right here too.
 */
export function PathsSection({ team }: { team: ApiResult<Person[]> }) {
  const t = useTranslations("paths");
  const names = new Map(team.ok ? team.data.map((person) => [person.slug, person.fullName]) : []);
  return (
    <Section id="paths" surface="dusk" className="paths">
      <h2 id="paths-heading" className="wide text-h2">
        {t("title")}
      </h2>
      <p className="lead mt-4">{t("intro")}</p>
      <ul className="paths__list">
        {DIRECTIONS.map(({ key, whatsappUrl, tech, mentors }) => {
          const who = mentors.flatMap((slug) => names.get(slug) ?? []);
          const row = (
            <>
              <strong>{t(`directions.${key}.title`)}</strong>
              <span className="path__text">
                {t(`directions.${key}.description`)}
                <span>{tech.join(", ")}</span>
              </span>
              <span className="path__who">{who.length > 0 && t("mentor", { names: who.join(", ") })}</span>
              <span className="path__go">
                {whatsappUrl ? t("join") : t("comingSoon")}
                {whatsappUrl && <Icon name="arrowUpRight" className="size-4.5" />}
              </span>
            </>
          );
          return (
            <li key={key}>
              {whatsappUrl ? (
                <ExternalLink href={whatsappUrl} className="path">
                  {row}
                </ExternalLink>
              ) : (
                <div className="path path--soon">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
