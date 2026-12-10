import { Sticker } from "@/components/stickers/Sticker";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { FOOTER_SECTIONS } from "@/config/sections";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/** Official DevTech community channels (PRODUCT-STRATEGY §10), shown in the footer. */
const SOCIAL_LINKS: { key: string; icon: IconName; href: string }[] = [
  { key: "linkedin", icon: "linkedin", href: "https://www.linkedin.com/company/devtechcommunity/posts/" },
  { key: "instagram", icon: "instagram", href: "https://www.instagram.com/devtech.beu/" },
  { key: "whatsappChannel", icon: "whatsapp", href: "https://whatsapp.com/channel/0029Vb8nmji4CrfbHHRc4V31" },
  { key: "whatsappGroup", icon: "whatsapp", href: "https://chat.whatsapp.com/Hnabxx0N7V652GjjGY31mB" },
];

/**
 * Footer on the dark brand surface (UX-WIREFRAMES §12): brand · sections · contact; bottom bar with © and AZ|EN.
 * Includes the Gmail contact and DevTech's official community channels (LinkedIn, Instagram, two WhatsApp links),
 * each opening in a new tab. These are the real links supplied by DevTech — no placeholder or guessed URLs.
 */
export function Footer({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const anchor = (id: string) => (sectionLinks ? `#${id}` : `${homeHref}#${id}`);
  const year = new Date().getFullYear();

  return (
    <footer className="surface-dark border-t border-line">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr]">
        <div className="flex items-center gap-4">
          <a href={sectionLinks ? "#home" : homeHref} className="inline-block rounded-lg">
            <Logo size={52} alt={t("a11y.homeLink")} className="h-11" />
          </a>
          {/* Resting spot for the global firefly guide at the end of the page, so it never floats over the links. */}
          <span className="footer-rest" data-mascot-anchor="footer" aria-hidden="true" />
        </div>

        <nav aria-label={t("a11y.footerNavigation")}>
          <h2 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("footer.sectionsTitle")}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1">
            {FOOTER_SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={anchor(section.id)} className="inline-flex min-h-11 items-center text-fg-muted transition-colors hover:text-fg">
                  {t(`nav.${section.id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("footer.contactTitle")}</h2>
          <a href={anchor("contact")} className={buttonClasses({ variant: "secondary", className: "mt-5" })}>
            {t("footer.contactCta")}
          </a>
          <a
            href="mailto:devtechbeu@gmail.com"
            className="mt-4 inline-flex min-h-11 items-center gap-2.5 text-fg-muted transition-colors hover:text-fg"
          >
            <Icon name="mail" className="size-5 text-accent" />
            <span>devtechbeu@gmail.com</span>
          </a>

          <h2 className="mt-8 text-eyebrow font-semibold uppercase text-fg-subtle">{t("footer.followTitle")}</h2>
          <ul className="mt-5 space-y-1">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.key}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 text-fg-muted transition-colors hover:text-fg"
                >
                  <Icon name={social.icon} className="size-5 text-accent" />
                  <span>{t(`footer.social.${social.key}` as Parameters<typeof t>[0])}</span>
                  <span className="sr-only">{t("a11y.opensInNewTab")}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="flex items-center gap-2 text-sm text-fg-subtle">
            {t("footer.copyright", { year })}
            {/* A tiny hidden discovery: hovering this star makes the firefly guide celebrate. */}
            <span data-mascot-react="excited" data-mascot-say="star" className="footer-star" aria-hidden="true">
              <Sticker name="sparkle" tone="lime" className="size-3.5" />
            </span>
          </p>
          <LanguageSwitcher label={t("a11y.languageSwitcherFooter")} />
        </Container>
      </div>
    </footer>
  );
}
