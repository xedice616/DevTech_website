import type { ReactNode } from "react";
import type { SectionId } from "@/config/sections";
import { cn } from "@/lib/cn";
import { ActiveSectionProvider } from "./ActiveSection";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SkipLink } from "./SkipLink";

/**
 * Page frame: skip link → header → <main id="main"> → footer. On the landing page (`sectionIds` given) navigation uses
 * in-page anchors, the active section is tracked and the first section runs under the header; elsewhere links lead back
 * to the landing page and the content starts below the header.
 */
export function PageShell({ homeHref, sectionIds, children }: {
  homeHref: string;
  sectionIds?: readonly SectionId[];
  children: ReactNode;
}) {
  const onLanding = Boolean(sectionIds?.length);
  return (
    <ActiveSectionProvider sectionIds={sectionIds ?? []}>
      <SkipLink />
      <Header homeHref={homeHref} sectionLinks={onLanding} />
      <main id="main" tabIndex={-1} className={cn("outline-none", !onLanding && "below-header")}>
        {children}
      </main>
      <Footer homeHref={homeHref} sectionLinks={onLanding} />
    </ActiveSectionProvider>
  );
}
