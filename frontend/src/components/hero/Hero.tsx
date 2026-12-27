import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { JoinLink } from "@/components/layout/JoinLink";
import { LightsToggle } from "@/components/lights/LightsToggle";
import { Lumi } from "@/components/mascot/Lumi";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { HeroWords } from "./HeroWords";

/** The three things the community does together; each word's verb in the lead lights up with it (landing.css). */
const VERBS = ["learn", "build", "shine"] as const;

const verb = (name: (typeof VERBS)[number]) =>
  function Verb(chunks: ReactNode) {
    return (
      <span className="hero__verb" data-verb={VERBS.indexOf(name)}>
        {chunks}
      </span>
    );
  };

/**
 * #home: the community's lights, one per member, write what it does together: learn, build, shine. The letters only
 * show where light falls on them, the visitor's pointer included. The words never depend on how many members there are.
 */
export function Hero({ lights }: { lights: boolean }) {
  const t = useTranslations("hero");
  return (
    <section id="home" aria-labelledby="home-heading" className="surface-dark hero" data-lights-play>
      <div className="hero__sky" aria-hidden="true" />
      <Lumi className="hero__lumi" lines={["home", "paths", "stories", "leaderboard"]} sizes="(min-width: 48rem) 40vw, 60vw" priority />
      <Container className="hero__in">
        <h1 id="home-heading">
          <span className="sr-only">{t("title")}</span>
          <span className="hero__together wide" aria-hidden="true">
            {t("together")}
          </span>
          <HeroWords words={VERBS.map((name) => t(`words.${name}`))} lights={lights} />
        </h1>
        <div className="hero__row">
          <p className="lead">{t.rich("lead", { learn: verb("learn"), build: verb("build"), shine: verb("shine") })}</p>
          <div className="hero__cta">
            <JoinLink />
            <a href="#paths" className={buttonClasses({ size: "lg", variant: "secondary" })}>
              {t("secondaryCta")}
            </a>
          </div>
        </div>
      </Container>
      <LightsToggle className="hero__still" />
    </section>
  );
}
