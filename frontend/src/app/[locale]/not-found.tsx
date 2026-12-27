import { useLocale, useTranslations } from "next-intl";
import { PageShell } from "@/components/layout/PageShell";
import { Lumi } from "@/components/mascot/Lumi";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";

/** Localized 404: Lumi stands in for the zero. */
export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  const home = `/${useLocale()}`;
  return (
    <PageShell homeHref={home}>
      <div className="surface-dark lost">
        <Container>
          <div className="lost__number">
            <span aria-hidden="true">4</span>
            <Lumi lines={["notFound"]} sizes="(min-width: 48rem) 30vw, 40vw" priority />
            <span aria-hidden="true">4</span>
          </div>
          <div className="lost__text">
            <h1 className="wide text-h1">{t("title")}</h1>
            <div>
              <p className="lead">{t("body")}</p>
              <a href={home} className={buttonClasses({ size: "lg", className: "mt-6" })}>
                {t("back")}
              </a>
            </div>
          </div>
        </Container>
      </div>
    </PageShell>
  );
}
