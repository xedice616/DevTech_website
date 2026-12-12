import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Lumi — the DevTech firefly mascot. The guide (MascotGuide.tsx) drives one instance, flying it around the page.
 * The art is the official Lumi illustration (public/mascot/lumi.png), cleanly cut from its background and kept on a
 * transparent canvas so it sits on any surface with its own warm golden glow (drop-shadow in styles/mascot.css).
 * The guide still sets an `expression`; with a single illustration the face stays the same, while a few expressions
 * add a subtle CSS flourish (a tilt when pondering, a dreamy lean when dozing). Purely decorative (aria-hidden) —
 * the guide's words live in the speech bubble elsewhere. An official multi-pose/vector asset can replace this file
 * without touching the mascot system.
 */

export type FireflyExpression =
  | "happy"
  | "curious"
  | "excited"
  | "sleepy"
  | "greeting"
  | "thinking"
  | "celebrating";

// Bump when the artwork is re-exported, so browsers fetch the new cut-out instead of a cached copy.
const ART_VERSION = "5";

export function Firefly({
  expression = "happy",
  className,
  style,
}: {
  expression?: FireflyExpression;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={cn("firefly", className)} style={style} data-expression={expression} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- small decorative sprite driven by the mascot guide, not content */}
      <img
        src={`/mascot/lumi.png?v=${ART_VERSION}`}
        alt=""
        className="firefly__sticker"
        data-active
        draggable={false}
        decoding="async"
        loading="eager"
      />
    </div>
  );
}
