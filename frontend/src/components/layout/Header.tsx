"use client";

import { useTranslations } from "next-intl";
import { HEADER_SECTIONS } from "@/config/sections";
import { AccountLink } from "./AccountLink";
import { useActiveSection } from "./ActiveSection";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { SiteMenu } from "./SiteMenu";

/**
 * Two dark slabs flush with the top edge, cut on the logo's slant; the page shows between them. Logo on the left; four
 * sections, language, account and the full menu on the right. `sectionLinks=false` (other pages) links back to the
 * landing page instead of to in-page anchors.
 */
export function Header({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const active = useActiveSection();
  const base = sectionLinks ? "" : homeHref;

  return (
    <header className="surface-dark hd">
      <a href={sectionLinks ? "#home" : homeHref} className="hd__logo">
        <Logo size={36} alt={t("a11y.homeLink")} priority />
      </a>
      <div className="hd__bar">
        <nav aria-label={t("a11y.mainNavigation")} className="hd__nav">
          <ul>
            {HEADER_SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`${base}#${section.id}`} aria-current={sectionLinks && active === section.id ? "true" : undefined}>
                  {t(`navShort.${section.id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitcher />
        <AccountLink />
        <SiteMenu homeHref={homeHref} sectionLinks={sectionLinks} />
        {sectionLinks && <span className="hd__progress" aria-hidden="true" />}
      </div>
    </header>
  );
}
