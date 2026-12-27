"use client";

import { useEffect, useRef, useState } from "react";
import { isStill, subscribeStill } from "@/lib/lights/motion";

/** Long enough for the lights to arrive, write the word and fall into step before they leave again. */
const HOLD = 6500;

/**
 * Every word fills the same width: a short one is set in a wide cut of the typeface, a long one in a narrow cut. Only
 * widths that canvas fonts can name are used, because the lights draw the same letters (lib/lights/engine.ts).
 */
export function stretchFor(word: string): string {
  const size = [...word].reduce((sum, letter) => sum + (/[Iİ]/.test(letter) ? 0.5 : 1), 0);
  if (size <= 3) return "112.5%";
  if (size <= 4) return "87.5%";
  if (size < 5) return "75%";
  return "62.5%";
}

/**
 * The words the community's lights write, one after another. Decoration: the heading next to it says the same as text.
 * Without `lights` (the member list did not load) the letters are simply bright.
 */
export function HeroWords({ words, lights }: { words: string[]; lights: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let timer: number | undefined;
    const run = () => {
      window.clearInterval(timer);
      if (isStill()) return;
      timer = window.setInterval(() => {
        const seen = (ref.current?.getBoundingClientRect().bottom ?? 0) > 0;
        if (seen && !document.hidden) setActive((i) => (i + 1) % words.length);
      }, HOLD);
    };
    run();
    const stop = subscribeStill(run);
    return () => {
      window.clearInterval(timer);
      stop();
    };
  }, [words.length]);

  return (
    <span ref={ref} className="hero__lit" aria-hidden="true" data-lights={lights ? "words" : undefined} data-word={active}>
      {words.map((word, i) => (
        <span key={word} className="hero__word" data-on={i === active} style={{ fontStretch: stretchFor(word) }}>
          {[...word].map((letter, k) => (
            <span key={k}>{letter}</span>
          ))}
        </span>
      ))}
    </span>
  );
}
