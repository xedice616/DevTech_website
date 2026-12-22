import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/hero/Hero";
import { PageShell } from "@/components/layout/PageShell";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { LeaderboardSection } from "@/components/sections/LeaderboardSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { PathsSection } from "@/components/sections/PathsSection";
import { PeopleSection } from "@/components/sections/PeopleSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { StoriesSection } from "@/components/sections/StoriesSection";
import { SECTION_IDS, type SectionId } from "@/config/sections";
import { routing } from "@/i18n/routing";
import { getFaqs, getLeaderboard, getPartners, getPeople, getPointLog, getProjects, getStories } from "@/lib/content";
import { jsonLd, localeMetadata, pageAlternates, structuredData } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const shared = await localeMetadata(locale);
  const alternates = pageAlternates(locale);
  return {
    alternates,
    // Page-level openGraph replaces the layout's, so carry the shared fields and add this page's URL.
    openGraph: { ...shared.openGraph, ...(alternates && { url: `/${locale}` }) },
  };
}

/**
 * The landing page (INFORMATION-ARCHITECTURE §4): the hero and nine content sections in the approved order.
 *
 * Data: content is static, typed, bilingual data (`@/lib/content`) — there is no backend or database. Each section
 * receives its own `ApiResult`, keeping the section components unchanged from when the content came from an API.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // The layout validates too, but layout and page render in parallel: without this guard an unknown segment such
  // as /favicon.ico would still fire seven backend requests (lang=favicon.ico) before the 404.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection();

  const [team, mentors, leaderboard, pointLog, projects, stories, partners, faqs] = await Promise.all([
    getPeople(locale, ["TEAM"]),
    getPeople(locale, ["MENTOR", "SPEAKER"]),
    getLeaderboard(),
    getPointLog(),
    getProjects(locale),
    getStories(locale),
    getPartners(locale),
    getFaqs(locale),
  ]);

  // Position of each section on the page (1-based), shown as the large outlined numeral beside its heading.
  const at = (id: SectionId) => SECTION_IDS.indexOf(id);
  const schema = structuredData(locale, (await getTranslations({ locale, namespace: "metadata" }))("description"));

  return (
    <PageShell homeHref={`/${locale}`} sectionIds={SECTION_IDS}>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />}
      <Hero />
      <AboutSection index={at("about")} />
      <PathsSection index={at("paths")} />
      <PeopleSection variant="team" result={team} index={at("team")} surface="light" sticker="rays" />
      <PeopleSection variant="mentors" result={mentors} index={at("mentors")} surface="subtle" sticker="loop" />
      <LeaderboardSection result={leaderboard} log={pointLog} index={at("leaderboard")} />
      <ProjectsSection result={projects} index={at("projects")} />
      <StoriesSection result={stories} index={at("stories")} />
      <PartnersSection result={partners} index={at("partners")} />
      <FaqSection result={faqs} index={at("faq")} />
      <ContactSection index={at("contact")} />
    </PageShell>
  );
}
