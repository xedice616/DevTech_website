import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { accentRich } from "./shared";

/** The six community activities (SCENE 03). Order is editorial, not alphabetical. */
const ACTIVITIES = ["learn", "hack", "workshops", "mentorship", "projects", "community"] as const;

/** The community's values (SCENE 05). */
const VALUES = ["together", "openKnowledge", "practical", "team", "initiative", "learnFromMistakes"] as const;

/** Small kicker: a hairline and a short label. Purely editorial wayfinding. */
function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="about__kicker">
      <span className="about__kicker-rule" aria-hidden="true" />
      <span className="about__kicker-label">{children}</span>
    </p>
  );
}

/**
 * #about — an editorial, scene-by-scene spread on the dark surface (the hero's scroll dive lands here). It tells the
 * DevTech story: identity, who we are, what we do, values, and a closing call to action. Content is static UI copy
 * drawn from confirmed facts only; no figures or organisational claims are made here (member/participant numbers and
 * the AICTSA / BEU recognition belong to other sections). The global firefly guide (PageShell → MascotGuide) is the
 * live mascot that floats through this section; the small ambient sparks below are decorative light only. Scroll
 * reveals and the firefly drift are motion-safe (sections.css, motion.css): with `prefers-reduced-motion: reduce`
 * everything is shown at rest.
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
      {/* Ambient fireflies — decorative light drifting behind the scenes; the live mascot is the global guide. */}
      <div className="about__fireflies" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="about__spark" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>

      <div className="about__story">
        {/* Who we are */}
        <div className="about__scene reveal-on-scroll">
          <Kicker>{t("who.kicker")}</Kicker>
          <div className="about__who">
            <h3 className="about__headline">{t("who.title")}</h3>
            <div className="about__prose">
              <p>{t("who.body")}</p>
              <p>{t("who.body2")}</p>
              <p>{t("who.body3")}</p>
              <p className="about__principle">{t("who.principle")}</p>
            </div>
          </div>
        </div>

        {/* What we do */}
        <div className="about__scene reveal-on-scroll">
          <Kicker>{t("do.kicker")}</Kicker>
          <h3 className="about__headline">{t("do.title")}</h3>
          <ol className="about__activities">
            {ACTIVITIES.map((key) => (
              <li key={key} className="about__activity">
                <h4 className="about__activity-title">{t(`do.items.${key}.title`)}</h4>
                <p className="about__activity-body">{t(`do.items.${key}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Our values */}
        <div className="about__scene reveal-on-scroll">
          <Kicker>{t("values.kicker")}</Kicker>
          <h3 className="about__headline">{t("values.title")}</h3>
          <ul className="about__values">
            {VALUES.map((key) => (
              <li key={key} className="about__value">
                <span className="about__value-text">{t(`values.items.${key}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
