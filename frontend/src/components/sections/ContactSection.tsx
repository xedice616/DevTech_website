import { useTranslations } from "next-intl";
import { JoinLink } from "@/components/layout/JoinLink";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "./ContactForm";

const STEPS = ["send", "team", "reply"] as const;

/**
 * #contact: every light in one ring, blinking together, with one open place at the top. Pointing at the sign-up button
 * lights it. Beside the ring, the form for anyone who wants to ask first.
 */
export function ContactSection() {
  const t = useTranslations("contact");
  return (
    <Section id="contact" surface="night" className="join">
      <div className="grid-12">
        <div className="orbit" data-lights="ring">
          <span className="orbit__gap" data-lights-gap aria-hidden="true">
            {t("yourPlace")}
          </span>
          <div className="orbit__in">
            <h2 id="contact-heading" className="wide">
              {t("joinTitle")}
            </h2>
            <p>{t("joinBody")}</p>
            <JoinLink />
          </div>
        </div>
        <div className="join__ask">
          <div className="surface-light sheet">
            <ContactForm />
          </div>
          <ol className="join__steps" aria-label={t("stepsTitle")}>
            {STEPS.map((step) => (
              <li key={step}>{t(`steps.${step}`)}</li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
