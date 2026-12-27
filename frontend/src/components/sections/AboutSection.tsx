import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { accentRich } from "./shared";

/** What we do, as three words that widen from the narrowest cut of the typeface to the widest. */
const WORDS = [
  { key: "learn", width: "62%" },
  { key: "hack", width: "92%" },
  { key: "projects", width: "125%" },
] as const;

const VALUES = ["together", "openKnowledge", "practical", "team", "initiative", "learnFromMistakes"] as const;

/** #about: three words that grow as you scroll, the promise we do not make, and what we hold on to. */
export function AboutSection() {
  const t = useTranslations("about");
  return (
    <Section id="about" surface="night" className="about">
      <div className="grid-12">
        <h2 id="about-heading" className="about__title wide text-h2">
          {t.rich("title", { accent: accentRich })}
        </h2>
        <p className="about__intro lead">{t("intro")}</p>
      </div>
      <ol className="words" data-lights="rows">
        {WORDS.map(({ key, width }) => (
          <li key={key} className="grid-12" style={{ "--w": width } as CSSProperties}>
            <h3>{t(`words.${key}`)}</h3>
            <p>{t(`do.items.${key}.body`)}</p>
          </li>
        ))}
      </ol>
      <div className="grid-12">
        <p className="about__vow wide text-h1">{t("who.principle")}</p>
        <ul className="about__values">
          {VALUES.map((key) => (
            <li key={key} className="lit">
              {t(`values.items.${key}`)}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
