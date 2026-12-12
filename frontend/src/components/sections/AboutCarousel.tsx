"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/components/ui/Icon";

/**
 * #about — a 3D perspective card carousel (SCENE spread). The seven cards below carry the DevTech story
 * (who/mission/what/learn/build/values/vision); the copy is drawn from the confirmed About content and
 * lives in `messages.about.cards.*`, so it stays bilingual (AZ/EN) and editable in one place.
 *
 * Interaction: the centre card is the focus; side cards fan back in 3D (CSS 3D transforms, driven by the
 * per-card `--off`/`--abs` custom properties set here). Clicking a side card brings it to the centre; the
 * viewport supports pointer drag / touch swipe, ←/→ keyboard navigation, prev/next buttons and dots.
 * Autoplay advances every few seconds and pauses on hover, focus or any interaction.
 *
 * Motion safety: with `prefers-reduced-motion: reduce` the component renders a plain, readable stacked list
 * instead of the 3D stage, and autoplay never starts. The initial (server) render is always the 3D stage, so
 * hydration matches; the list only appears after the client confirms the reduced-motion preference.
 */

/** The seven story cards, in order. Each maps to `about.cards.<key>` and a decorative glyph. */
type CardKey = "who" | "mission" | "do" | "learn" | "build" | "values" | "vision";

const CARDS: readonly { key: CardKey; icon: IconName }[] = [
  { key: "who", icon: "globe" },
  { key: "mission", icon: "sparkles" },
  { key: "do", icon: "terminal" },
  { key: "learn", icon: "pen" },
  { key: "build", icon: "cpu" },
  { key: "values", icon: "check" },
  { key: "vision", icon: "chart" },
];

const COUNT = CARDS.length;
const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 44; // px of horizontal travel that commits a swipe

/** Shortest signed distance from `active` to card `i` on the ring (−3..3 for 7 cards). */
function ringOffset(i: number, active: number): number {
  let off = i - active;
  if (off > COUNT / 2) off -= COUNT;
  if (off < -COUNT / 2) off += COUNT;
  return off;
}

export function AboutCarousel() {
  const t = useTranslations("about");
  const cards = CARDS.map(({ key, icon }, i) => ({
    key,
    icon,
    n: String(i + 1).padStart(2, "0"),
    title: t(`cards.${key}.title`),
    body: t(`cards.${key}.body`),
  }));

  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const drag = useRef({ down: false, startX: 0, moved: false });

  const go = useCallback((dir: number) => setActive((a) => (a + dir + COUNT) % COUNT), []);
  const goTo = useCallback((i: number) => setActive(((i % COUNT) + COUNT) % COUNT), []);

  // Honour the reduced-motion preference, live.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Autoplay — paused on interaction/hover/focus, off entirely under reduced motion or a hidden tab.
  useEffect(() => {
    if (reduced || paused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % COUNT);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { down: true, startX: e.clientX, moved: false };
    setPaused(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current.down && Math.abs(e.clientX - drag.current.startX) > 6) drag.current.moved = true;
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.down) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.down = false;
    if (dx <= -SWIPE_THRESHOLD) go(1);
    else if (dx >= SWIPE_THRESHOLD) go(-1);
  };

  // Reduced motion: a plain, fully-readable stacked list (no 3D, no autoplay).
  if (reduced) {
    return (
      <ol className="about-cards-list">
        {cards.map((card) => (
          <li key={card.key} className="about-cards-list__item">
            <span className="about-cards-list__n" aria-hidden="true">
              {card.n}
            </span>
            <div>
              <h3 className="about-cards-list__title">{card.title}</h3>
              <p className="about-cards-list__body">{card.body}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="acards">
      <div
        className="acards__viewport"
        role="group"
        aria-roledescription={t("carousel.roleDescription")}
        aria-label={t("carousel.label")}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current.down = false)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="acards__track" aria-live="off">
          {cards.map((card, i) => {
            const off = ringOffset(i, active);
            const abs = Math.abs(off);
            const isActive = off === 0;
            const hidden = abs > 2;
            const style = {
              "--off": off,
              "--abs": abs,
              zIndex: 20 - abs,
              opacity: hidden ? 0 : 1,
              pointerEvents: hidden ? "none" : "auto",
            } as CSSProperties;
            return (
              <article key={card.key} className="acard" data-active={isActive} style={style}>
                <div className="acard__top">
                  <span className="acard__n" aria-hidden="true">
                    {card.n}
                  </span>
                  <span className="acard__glyph" aria-hidden="true">
                    <Icon name={card.icon} className="size-6" />
                  </span>
                </div>
                <h3 className="acard__title">{card.title}</h3>
                <p className="acard__body">{card.body}</p>
                {/* Mouse/touch target to centre a side card; keyboard & SR users use the dots/arrows below. */}
                {!isActive && (
                  <button
                    type="button"
                    className="acard__hit"
                    aria-hidden="true"
                    tabIndex={-1}
                    onClick={() => {
                      if (!drag.current.moved) goTo(i); // ignore the click that ends a drag
                    }}
                  />
                )}
              </article>
            );
          })}
        </div>
      </div>

      <div className="acards__controls">
        <button type="button" className="acards__arrow" aria-label={t("carousel.prev")} onClick={() => go(-1)}>
          <Icon name="arrowRight" className="acards__arrow-icon acards__arrow-icon--prev" />
        </button>

        <ol className="acards__dots" aria-label={t("carousel.label")}>
          {cards.map((card, i) => (
            <li key={card.key}>
              <button
                type="button"
                aria-label={t("carousel.goTo", { title: card.title })}
                aria-current={i === active}
                className="acards__dot"
                data-active={i === active}
                onClick={() => goTo(i)}
              />
            </li>
          ))}
        </ol>

        <button type="button" className="acards__arrow" aria-label={t("carousel.next")} onClick={() => go(1)}>
          <Icon name="arrowRight" className="acards__arrow-icon" />
        </button>
      </div>

      <p className="acards__hint" aria-hidden="true">
        {t("carousel.hint")}
      </p>
    </div>
  );
}
