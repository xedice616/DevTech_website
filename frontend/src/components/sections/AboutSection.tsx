import Image from "next/image";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";

const to = (id: string) =>
  function SectionLink(chunks: ReactNode) {
    return (
      <a href={`#${id}`} className="text-link">
        {chunks}
      </a>
    );
  };

/** #about: a photo of the people and, in plain sentences, what you can do here. Each sentence links to its section. */
export function AboutSection() {
  const t = useTranslations("about");
  return (
    <Section id="about" surface="night" className="about">
      <div className="grid-12">
        <figure className="about__photo">
          <Image
            src="/images/stories/tech-meetup-2026-g1.jpg"
            alt={t("photoAlt")}
            width={1400}
            height={1050}
            sizes="(min-width: 64rem) 55vw, 100vw"
          />
          <figcaption>{t("photoCaption")}</figcaption>
        </figure>
        <div className="about__text">
          <h2 id="about-heading" className="wide text-h2">
            {t("title")}
          </h2>
          <p>{t.rich("lessons", { paths: to("paths"), ranking: to("leaderboard") })}</p>
          <p>{t.rich("events", { stories: to("stories") })}</p>
          <p>{t.rich("projects", { projects: to("projects") })}</p>
          <p>{t("beginners")}</p>
        </div>
      </div>
    </Section>
  );
}
