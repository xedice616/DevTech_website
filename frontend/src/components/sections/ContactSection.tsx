import Image from "next/image";
import { useTranslations } from "next-intl";
import { JoinLink } from "@/components/layout/JoinLink";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "./ContactForm";

/** #contact: how to join, the people who will answer, and the form for anyone who wants to ask first. */
export function ContactSection() {
  const t = useTranslations("contact");
  return (
    <Section id="contact" surface="night" className="join">
      <div className="grid-12">
        <div className="join__text">
          <h2 id="contact-heading" className="wide text-h2">
            {t("joinTitle")}
          </h2>
          <p className="lead">{t("joinBody")}</p>
          <JoinLink />
          <figure className="join__photo">
            <Image src="/images/stories/infoday-2026-g4.jpg" alt={t("photoAlt")} width={1280} height={960} sizes="(min-width: 64rem) 45vw, 100vw" />
            <figcaption>{t("photoCaption")}</figcaption>
          </figure>
        </div>
        <div className="surface-light sheet">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
