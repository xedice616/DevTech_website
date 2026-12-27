import { useLocale, useTranslations } from "next-intl";
import { Lumi } from "@/components/mascot/Lumi";
import { Accordion } from "@/components/ui/Accordion";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Faq } from "@/lib/api/types";
import { ContactLink, SectionEmpty, SectionUnavailable } from "./shared";

/** #faq: Lumi keeps the heading company while the answers open beside it. */
export function FaqSection({ result }: { result: ApiResult<Faq[]> }) {
  const t = useTranslations("faq");
  const pageLocale = useLocale();
  return (
    <Section id="faq" surface="day" className="faq">
      <div className="grid-12">
        <div className="faq__side">
          <div>
            <h2 id="faq-heading" className="wide text-h2">
              {t("title")}
            </h2>
            <Lumi className="faq__lumi" lines={["faq"]} sizes="14rem" />
            <ContactLink>{t("cta")}</ContactLink>
          </div>
        </div>
        <div className="faq__list">
          {!result.ok ? (
            <SectionUnavailable />
          ) : result.data.length === 0 ? (
            <SectionEmpty message={t("empty")} />
          ) : (
            <Accordion
              defaultOpenIds={result.data[0] ? [result.data[0].slug] : undefined}
              items={result.data.map((item) => {
                const lang = item.locale !== pageLocale ? item.locale : undefined;
                return {
                  id: item.slug,
                  title: <span lang={lang}>{item.question}</span>,
                  content: (
                    <p className="whitespace-pre-line" lang={lang}>
                      {item.answer}
                    </p>
                  ),
                };
              })}
            />
          )}
        </div>
      </div>
    </Section>
  );
}
