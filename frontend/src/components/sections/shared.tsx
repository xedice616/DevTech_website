import type { MouseEventHandler, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** Renders `<accent>…</accent>` in a section title. */
export function accentRich(chunks: ReactNode) {
  return <em className="accent-word">{chunks}</em>;
}

/** A section whose request failed: neutral message, the rest of the page is unaffected. */
export function SectionUnavailable() {
  const t = useTranslations("status");
  return <EmptyState icon="info" message={t("sectionUnavailable")} />;
}

/** Honest empty state with an optional contact action; the section itself always stays so its anchor works. */
export function SectionEmpty({ message, action }: { message: ReactNode; action?: ReactNode }) {
  return <EmptyState message={message} action={action} />;
}

/**
 * In-page link to #contact. `subject` pre-fills the form's subject on the client only; the contact form listens for
 * clicks on `[data-contact-subject]`, and the subject stays editable.
 */
export function ContactLink({
  children,
  subject,
  className,
  onClick,
}: {
  children: ReactNode;
  subject?: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a href="#contact" onClick={onClick} data-contact-subject={subject} className={cn("link", className)}>
      {children}
      <Icon name="arrowRight" className="size-4" />
    </a>
  );
}

/** External link: new tab, announced for screen readers. */
export function ExternalLink({
  href,
  children,
  className,
  label,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  /** Accessible name when the visible content is an icon. */
  label?: string;
}) {
  const t = useTranslations("a11y");
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label ? `${label} ${t("opensInNewTab")}` : undefined}>
      {children}
      {!label && <span className="sr-only"> {t("opensInNewTab")}</span>}
    </a>
  );
}
