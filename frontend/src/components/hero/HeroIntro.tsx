"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Firefly } from "@/components/mascot/Firefly";

/**
 * The cinematic entrance ("IGNITE"): a full-screen dark preloader that plays once per session — the firefly ignites
 * in the dark, the giant DEVTECH wordmark lights up, then the whole thing bursts into the light hero. It is purely
 * a decorative splash:
 * - A no-flash gate script in the root layout sets `html[data-intro-seen]` BEFORE paint when the visitor has already
 *   seen it this session or prefers reduced motion; CSS then hides this overlay with no flash. On a first visit it
 *   renders and plays.
 * - The sequence itself is CSS (auto-plays, `fill: forwards`, ends hidden + non-interactive), so it clears itself
 *   even if JS is slow. This effect only records "seen" and wires skip (click / Esc / scroll → jump to the end).
 * - Decorative visuals are aria-hidden; a labelled Skip button stays reachable. Focus is never trapped and the
 *   overlay auto-dismisses, so assistive-tech and keyboard users are never stuck.
 */
const INTRO_SEEN = "devtech-intro-seen";
const WORDMARK = "DEVTECH";

export function HeroIntro() {
  const t = useTranslations("hero");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let seen = false;
    let reduced = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN) === "1";
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {}
    if (seen || reduced) {
      document.documentElement.setAttribute("data-intro-seen", "");
      // One-off unmount on mount for visitors who should skip the splash; a client-only check (sessionStorage /
      // matchMedia) that can't run during render without a hydration mismatch, so it stays in the effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(true);
      return;
    }
    // First visit this session: record it and let the CSS sequence play. Allow skipping to the end.
    try {
      sessionStorage.setItem(INTRO_SEEN, "1");
    } catch {}
    const finish = () => setDone(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    // The CSS sequence lasts ~2.6s; remove the node a touch after so it never lingers.
    const timer = window.setTimeout(finish, 2800);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", finish, { passive: true, once: true });
    window.addEventListener("touchmove", finish, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (done) return null;

  return (
    <div className="hero-intro">
      <div className="hero-intro__stage" aria-hidden="true">
        <div className="hero-intro__firefly">
          <Firefly expression="excited" className="size-full" />
        </div>
        <p className="hero-intro__word">
          {WORDMARK.split("").map((ch, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </p>
        <span className="hero-intro__flash" />
      </div>
      <button type="button" className="hero-intro__skip" onClick={() => setDone(true)}>
        {t("skipIntro")}
      </button>
    </div>
  );
}
