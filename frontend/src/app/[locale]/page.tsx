import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/hero/Hero";
import { PageShell } from "@/components/layout/PageShell";
import { LightWorld } from "@/components/lights/LightWorld";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { LeaderboardSection } from "@/components/sections/LeaderboardSection";
import { MentorsSection } from "@/components/sections/MentorsSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { PathsSection } from "@/components/sections/PathsSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { StoriesSection } from "@/components/sections/StoriesSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { SECTION_IDS } from "@/config/sections";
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
 * The landing page. It moves from night through the blue hour into day and back to night, and the community's lights
 * (one per member, LightWorld) travel down it with the visitor. Each section receives its own `ApiResult`, so one
 * failed request never takes the others down.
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

  const members = leaderboard.ok ? leaderboard.data.length : 0;
  const schema = structuredData(locale, (await getTranslations({ locale, namespace: "metadata" }))("description"));

  return (
    <PageShell homeHref={`/${locale}`} sectionIds={SECTION_IDS}>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />}
      <Hero lights={members > 0} />
      <AboutSection />
      <PathsSection />
      <ProjectsSection result={projects} />
      <StoriesSection result={stories} />
      <TeamSection result={team} />
      <MentorsSection result={mentors} />
      <LeaderboardSection result={leaderboard} log={pointLog} />
      <PartnersSection result={partners} />
      <FaqSection result={faqs} />
      <ContactSection />
      {members > 0 && <LightWorld count={members} />}
    </PageShell>
  );
}
