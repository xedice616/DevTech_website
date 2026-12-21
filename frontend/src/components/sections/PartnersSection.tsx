import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Partner, PartnerTier } from "@/lib/api/types";
import { ContactLink, SectionEmpty, SectionUnavailable } from "./shared";
import { PartnerMarquee } from "./PartnerMarquee";

const TIERS: PartnerTier[] = ["STRATEGIC", "PARTNER", "SUPPORTER"];

/**
 * #partners (UX-WIREFRAMES §9): each tier (sponsors, collaborators, supporters) is shown as a continuously
 * scrolling logo marquee — the sponsors and collaborators glide together through the section, with the strategic
 * tier on a larger row. A tier without partners is not shown; with no partners at all the section shows an
 * invitation instead. Logos link to the partner's site in a new tab when a URL is set.
 */
export function PartnersSection({ result, index }: { result: ApiResult<Partner[]>; index: number }) {
  const t = useTranslations("partners");
  return (
    <Section
      id="partners"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      surface="subtle"
      index={index}
      sticker="rays"
      action={
        result.ok && result.data.length > 0 ? (
          <ContactLink subject={t("subject")} mascotSay="partnerCta">
            {t("cta")}
          </ContactLink>
        ) : undefined
      }
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty
          message={t("empty")}
          action={
            <a href="#contact" data-contact-subject={t("subject")} className={buttonClasses()}>
              {t("emptyCta")}
            </a>
          }
        />
      ) : (
        <div className="flex flex-col gap-12">
          {TIERS.map((tier) => {
            const partners = result.data.filter((p) => p.tier === tier);
            if (partners.length === 0) return null;
            return (
              <div key={tier}>
                <h3 className="tier__title">{t(`tiers.${tier}`)}</h3>
                <PartnerMarquee partners={partners} strategic={tier === "STRATEGIC"} />
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}
