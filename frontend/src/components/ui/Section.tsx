import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

export type SectionSurface = "night" | "dusk" | "hour" | "ice" | "day";

/** The page's light, from night to day. Each surface sets the colour roles for everything inside it. */
const SURFACES: Record<SectionSurface, string> = {
  night: "surface-dark",
  dusk: "surface-dark bg-canvas-subtle",
  hour: "surface-hour",
  ice: "surface-ice",
  day: "surface-light bg-surface",
};

/**
 * The shared section frame: a landmark named by its own heading, a surface and the page column. Each section lays out
 * its heading and content itself, because no two sections share a composition. Give the heading `id="<id>-heading"`.
 */
export function Section({ id, surface, className, children, bleed }: {
  id: string;
  surface: SectionSurface;
  className?: string;
  children: ReactNode;
  /** Content that runs the full width of the screen, above the page column. */
  bleed?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn("sec", SURFACES[surface], className)}>
      {bleed}
      <Container>{children}</Container>
    </section>
  );
}
