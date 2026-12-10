import { Fragment, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Firefly } from "@/components/mascot/Firefly";
import { Sticker, StickerNote } from "@/components/stickers/Sticker";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Section";
import { splitAccentWords, stripAccent } from "@/lib/accent-text";
import { cn } from "@/lib/cn";
import { HeroStage } from "./HeroStage";

/**
 * #home — "Enter the world of DevTech". A calm, editorial hero on the light brand surface: a dominant display
 * headline and two CTAs beside the hero's one focal visual — the DevTech firefly living inside its own small
 * glowing "habitat" world. The firefly is the global guide: it flies in, greets, and settles on this stage's
 * anchor (`data-mascot-anchor="home"`); a static firefly is server-rendered as a fallback. Copy is DRAFT
 * (hero.* messages) until DevTech approves it.
 */
export function Hero() {
  const t = useTranslations();
  const title = t.raw("hero.title") as string;
  const words = splitAccentWords(title);
  const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <HeroStage labelledBy="home-heading" ghost="DEVTECH">
      <Container className="hero__layout">
        <div className="hero__copy">
          <Eyebrow className="hero-enter" style={stagger(0)}>
            {t("hero.eyebrow")}
          </Eyebrow>

          <h1 id="home-heading" className="hero__title font-display font-medium">
            <span className="sr-only">{stripAccent(title)}</span>
            <span aria-hidden="true">
              {words.map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className={cn("hero-title__word", word.some((p) => p.accent) && "hero-title__word--accent")}>
                    <span className="hero-title__inner" style={stagger(i + 1)}>
                      {word.map((part, j) => (
                        <span key={j} className={cn(part.accent && "hero-title__accent")}>
                          {part.text}
                        </span>
                      ))}
                    </span>
                  </span>
                  {word.some((p) => p.accent) && <Sticker name="underline" tone="mint" className="hero-title__underline" />}
                </Fragment>
              ))}
            </span>
          </h1>

          <p className="hero__lead hero-enter" style={stagger(words.length + 1)}>
            {t("hero.lead")}
          </p>

          <div className="hero__ctas hero-enter" style={stagger(words.length + 2)}>
            <a
              href="#paths"
              data-mascot-react="excited"
              data-mascot-say="cta"
              data-mascot-celebrate
              className={buttonClasses({ size: "lg", className: "hero-cta group w-full sm:w-auto" })}
            >
              <span>{t("hero.primaryCta")}</span>
              <span className="hero-cta__icon" aria-hidden="true">
                <Icon name="arrowRight" className="size-4" />
              </span>
            </a>
            <a
              href="#contact"
              data-mascot-react="curious"
              data-mascot-say="contactCta"
              className={buttonClasses({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}
            >
              {t("hero.secondaryCta")}
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__orb" aria-hidden="true">
            <span className="hero__orb-sheen" />
            <span className="hero__mote hero__mote--a" />
            <span className="hero__mote hero__mote--b" />
            <span className="hero__mote hero__mote--c" />
          </div>
          <div className="hero__guide">
            <div className="hero__anchor" data-mascot-anchor="home">
              <Firefly className="hero__guide-placeholder size-full" />
            </div>
          </div>
          <span className="hero__note" aria-hidden="true">
            <StickerNote>{t("hero.guideNote")}</StickerNote>
            <Sticker name="arrow" tone="ink" className="hero__note-arrow" />
          </span>
        </div>
      </Container>

      <a href="#about" className="hero-scroll-cue hero-enter" style={stagger(words.length + 3)}>
        <span aria-hidden="true">{t("hero.scrollCue")}</span>
        <span className="sr-only">{t("hero.scrollCueLabel")}</span>
        <span aria-hidden="true" className="hero-scroll-cue__track">
          <span className="hero-scroll-cue__fill" />
        </span>
      </a>
    </HeroStage>
  );
}
