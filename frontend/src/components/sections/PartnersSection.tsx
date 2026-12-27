import Image from "next/image";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Partner, PartnerTier } from "@/lib/api/types";
import { isExternalImage } from "@/lib/images";
import { ContactLink, ExternalLink, SectionEmpty, SectionUnavailable } from "./shared";

const TIERS: PartnerTier[] = ["STRATEGIC", "PARTNER", "SUPPORTER"];

/** #partners: every logo as its owner made it, standing still so it can be read. Sponsors are larger. */
export function PartnersSection({ result }: { result: ApiResult<Partner[]> }) {
  const t = useTranslations("partners");
  const partners = result.ok ? result.data : [];
  return (
    <Section id="partners" surface="day" className="partners">
      <div className="partners__top">
        <h2 id="partners-heading" className="wide text-h2">
          {t("title")}
        </h2>
        {partners.length > 0 && <ContactLink subject={t("subject")}>{t("cta")}</ContactLink>}
      </div>
      {!result.ok ? (
        <SectionUnavailable />
      ) : partners.length === 0 ? (
        <SectionEmpty
          message={t("empty")}
          action={
            <a href="#contact" data-contact-subject={t("subject")} className={buttonClasses()}>
              {t("emptyCta")}
            </a>
          }
        />
      ) : (
        TIERS.map((tier) => {
          const list = partners.filter((partner) => partner.tier === tier);
          if (list.length === 0) return null;
          return (
            <div key={tier} className="tier" data-tier={tier}>
              <h3>{t(`tiers.${tier}`)}</h3>
              <ul>
                {list.map((partner) => (
                  <li key={partner.slug}>
                    <PartnerLogo partner={partner} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </Section>
  );
}

function PartnerLogo({ partner }: { partner: Partner }) {
  const t = useTranslations("partners");
  const face = partner.logoUrl ? (
    <Image src={partner.logoUrl} alt={partner.name} fill sizes="240px" unoptimized={isExternalImage(partner.logoUrl)} />
  ) : (
    <span className="wide text-h3">{partner.name}</span>
  );
  if (!partner.websiteUrl) return <span className="partner">{face}</span>;
  return (
    <ExternalLink href={partner.websiteUrl} label={t("visit", { name: partner.name })} className="partner">
      {face}
    </ExternalLink>
  );
}
