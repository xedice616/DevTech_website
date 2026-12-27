import { useTranslations } from "next-intl";
import { LightsToggle } from "@/components/lights/LightsToggle";
import { Container } from "@/components/ui/Container";
import { FOOTER_SECTIONS } from "@/config/sections";
import { SOCIAL_LINKS } from "@/config/social";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/** Footer on the night surface: brand and email, every section, the community's channels, language, pause control. */
export function Footer({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const base = sectionLinks ? "" : homeHref;

  return (
    <footer className="surface-dark ft">
      <Container>
        <div className="ft__top">
          <div className="ft__brand">
            <a href={sectionLinks ? "#home" : homeHref} className="inline-block">
              <Logo size={46} alt={t("a11y.homeLink")} />
            </a>
            <div className="mt-4">
              <a href="mailto:devtechbeu@gmail.com" className="ft__mail">
                devtechbeu@gmail.com
              </a>
            </div>
          </div>
          <nav aria-label={t("a11y.footerNavigation")}>
            <ul className="ft__two">
              {FOOTER_SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`${base}#${section.id}`}>{t(`nav.${section.id}`)}</a>
                </li>
              ))}
            </ul>
          </nav>
          <ul>
            {SOCIAL_LINKS.map((social) => (
              <li key={social.key}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  {t(`footer.social.${social.key}`)}
                  <span className="sr-only"> {t("a11y.opensInNewTab")}</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`${base}#contact`}>{t("footer.contactCta")}</a>
            </li>
          </ul>
        </div>
        <div className="ft__bottom">
          <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
          <LightsToggle />
          <LanguageSwitcher label={t("a11y.languageSwitcherFooter")} />
        </div>
      </Container>
    </footer>
  );
}
