import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JoinLink } from "@/components/layout/JoinLink";
import { PageShell } from "@/components/layout/PageShell";
import { Container } from "@/components/ui/Container";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/seo";

const WORK = ["training", "mentorship", "projects", "events", "career", "community"] as const;
const VALUES = ["learning", "collaboration", "responsibility", "innovation", "sharing", "community"] as const;
/** Names of the fields, the same in both languages. */
const FIELDS = [
  "Frontend Development",
  "Backend Development — Java & Python",
  "Mobile Development",
  "Artificial Intelligence & Machine Learning",
  "Embedded Systems",
  "UI/UX Design",
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safe, namespace: "aboutPage" });
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: pageAlternates(safe, "/haqqimizda") };
}

/** DevTech in its own words: who, mission and vision, what we do, fields and values. The landing page has the short version. */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  const t = await getTranslations("aboutPage");
  const tHero = await getTranslations("hero");

  return (
    <PageShell homeHref={`/${locale}`}>
      <div className="surface-dark who">
        <Container>
          <h1 className="wide text-h1" lang="en">
            {t("headline")}
          </h1>
          <p className="who__tagline" lang="en">
            {t("tagline")}
          </p>
          <section aria-labelledby="who-heading" className="grid-12 who__main">
            <div className="who__text">
              <h2 id="who-heading" className="wide text-h2">
                {t("whoTitle")}
              </h2>
              <p>{t("who1")}</p>
              <p>{t("who2")}</p>
              <p>{t("who3")}</p>
              <p>{t("who4")}</p>
            </div>
            <figure className="who__photo">
              <Image src="/images/stories/infoday-2026.jpg" alt={t("photoAlt")} width={1280} height={720} sizes="(min-width: 64rem) 45vw, 100vw" />
              <figcaption>{t("photoCaption")}</figcaption>
            </figure>
          </section>
        </Container>
      </div>

      <div className="surface-hour sec">
        <Container className="aims">
          <section aria-labelledby="mission-heading">
            <h2 id="mission-heading" className="wide text-h2">
              {t("missionTitle")}
            </h2>
            <p>{t("mission1")}</p>
            <p>{t("mission2")}</p>
          </section>
          <section aria-labelledby="vision-heading">
            <h2 id="vision-heading" className="wide text-h2">
              {t("visionTitle")}
            </h2>
            <p>{t("vision1")}</p>
            <p>{t("vision2")}</p>
          </section>
        </Container>
      </div>

      <div className="surface-light bg-surface sec">
        <Container>
          <section aria-labelledby="work-heading">
            <h2 id="work-heading" className="wide text-h2">
              {t("workTitle")}
            </h2>
            <ol className="doings">
              {WORK.map((key, i) => (
                <li key={key}>
                  <span className="doings__no narrow" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 lang="en">{t(`work.${key}.name`)}</h3>
                  <p>{t(`work.${key}.text`)}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="fields-heading" className="grid-12 fields">
            <div className="fields__side">
              <h2 id="fields-heading" className="wide text-h2">
                {t("fieldsTitle")}
              </h2>
              <p>{t("fieldsIntro")}</p>
            </div>
            <div className="fields__main">
              <ul lang="en">
                {FIELDS.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
              <p>{t("fieldsNote")}</p>
              <Link href={`/${locale}#paths`} className="link">
                {tHero("secondaryCta")}
              </Link>
            </div>
          </section>
        </Container>
      </div>

      <div className="surface-ice sec">
        <Container>
          <section aria-labelledby="values-heading">
            <h2 id="values-heading" className="wide text-h2">
              {t("valuesTitle")}
            </h2>
            <dl className="values">
              {VALUES.map((key) => (
                <div key={key}>
                  <dt lang="en">{t(`values.${key}.name`)}</dt>
                  <dd>{t(`values.${key}.text`)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Container>
      </div>

      <div className="surface-dark sec">
        <Container>
          <section aria-labelledby="closing-heading" className="grid-12 closing">
            <div className="closing__text">
              <h2 id="closing-heading" className="wide text-h2">
                {t("closingTitle")}
              </h2>
              <p>{t("closing1")}</p>
              <p>{t("closing2")}</p>
            </div>
            <div className="closing__join">
              <p lang="en">
                <strong>{t("start")}</strong>
                <span>{t("tagline")}</span>
                <span>{t("join")}</span>
              </p>
              <JoinLink />
            </div>
          </section>
        </Container>
      </div>
    </PageShell>
  );
}
