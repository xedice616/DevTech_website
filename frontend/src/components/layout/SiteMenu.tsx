"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { SECTIONS } from "@/config/sections";
import { SOCIAL_LINKS } from "@/config/social";
import { AccountLink } from "./AccountLink";
import { useActiveSection } from "./ActiveSection";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * The full-screen menu, at every width: all sections, account, language and channels. A modal <dialog>, so the page
 * behind is inert, focus stays inside, Esc closes it and focus returns to the menu button.
 * `sectionLinks=false` (pages other than the landing page) points the links back to the landing page.
 */
export function SiteMenu({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const base = sectionLinks ? "" : homeHref;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button ref={buttonRef} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="hd__menu">
        <span aria-hidden="true">
          <i />
          <i />
        </span>
        <span className="sr-only">{t("a11y.openMenu")}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t("a11y.menu")}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          setOpen(false);
          buttonRef.current?.focus();
        }}
        className="surface-dark menu"
        lang={locale}
      >
        <div className="menu__in">
          <div className="menu__top">
            <a href={sectionLinks ? "#home" : homeHref} onClick={close}>
              <Logo size={36} alt={t("a11y.homeLink")} />
            </a>
            <button type="button" onClick={close} className="menu__close" aria-label={t("a11y.closeMenu")}>
              {t("common.close")}
              <Icon name="close" />
            </button>
          </div>

          <nav aria-label={t("a11y.mobileNavigation")} className="menu__list">
            <ul>
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`${base}#${section.id}`}
                    onClick={close}
                    aria-current={active === section.id ? "true" : undefined}
                    className="wide"
                  >
                    {t(`nav.${section.id}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="menu__foot">
            <AccountLink onClick={close} />
            <ul className="menu__social">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.key}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    {t(`footer.social.${social.key}`)}
                    <span className="sr-only"> {t("a11y.opensInNewTab")}</span>
                  </a>
                </li>
              ))}
            </ul>
            <LanguageSwitcher label={t("a11y.languageSwitcherMenu")} />
          </div>
        </div>
      </dialog>
    </>
  );
}
