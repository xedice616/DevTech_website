"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The hero's stage on the light editorial surface — a cinematic, mascot-led first screen. The composition, its
 * one-time entrance "bloom", the oversized ghost wordmark and the scroll parallax all live in CSS (styles/motion.css),
 * and the global DevTech firefly guide flies to this stage's anchor (`data-mascot-anchor="home"`). No WebGL — the
 * cinematic feel is CSS (+ the firefly's own Canvas glow trail).
 *
 * This client wrapper adds one lightweight touch of life: it publishes the pointer's position over the hero as
 * `--px`/`--py` (-1..1) CSS variables, which the orb reads to bank in 3D toward the cursor. One rAF-throttled
 * listener, only on fine pointers with motion allowed; otherwise the variables stay at rest (identity transform).
 * All motion is reduced-motion-gated in CSS.
 *
 * - `ghost`: a giant, low-contrast outline wordmark that drifts behind the headline on scroll (decorative).
 */
export function HeroStage({ labelledBy, ghost, children }: { labelledBy: string; ghost?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty("--px", px.toFixed(3));
      el.style.setProperty("--py", py.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      px = 0;
      py = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={ref} id="home" aria-labelledby={labelledBy} className="hero surface-dark">
      {/* Slow-drifting aurora fields — ambient depth behind the composition (decorative, reduced-motion safe). */}
      <span className="hero__aurora" aria-hidden="true" />
      {/* One-time entrance: a soft cream wash that blooms away as the firefly lands. Decorative, non-blocking. */}
      <span className="hero__bloom" aria-hidden="true" />
      {ghost && (
        <span className="hero__ghost" aria-hidden="true">
          {ghost}
        </span>
      )}
      <div className="hero__stage">{children}</div>
    </section>
  );
}
