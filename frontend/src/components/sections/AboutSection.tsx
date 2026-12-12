import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { AboutCarousel } from "./AboutCarousel";
import { accentRich } from "./shared";

/**
 * #about — the DevTech story told as an interactive 3D card carousel on the dark brand surface (the hero's
 * scroll dive lands here). The seven cards (who we are, mission, what we do, learning, projects, values,
 * vision) carry confirmed About copy only; member/participant figures and the AICTSA / BEU recognition
 * belong to other sections. The global firefly guide (PageShell → MascotGuide) floats through this section;
 * the ambient sparks below are decorative light. The carousel itself is motion-safe (see AboutCarousel):
 * with `prefers-reduced-motion: reduce` it degrades to a plain readable list.
 */
export function AboutSection({ index }: { index: number }) {
  const t = useTranslations("about");
  return (
    <Section
      id="about"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      intro={t("intro")}
      surface="dark"
      index={index}
      className="about"
    >
      {/* Ambient fireflies — decorative light drifting behind the carousel; the live mascot is the global guide. */}
      <div className="about__fireflies" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="about__spark" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>

      <div className="about__story">
        <AboutCarousel />
      </div>
    </Section>
  );
}
