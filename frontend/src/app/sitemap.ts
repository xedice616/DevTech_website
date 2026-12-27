import type { MetadataRoute } from "next";
import { languageAlternates, siteUrl } from "@/config/site";
import { routing } from "@/i18n/routing";

// SITE_URL is read at request time (runtime configuration), not baked in at build time.
export const dynamic = "force-dynamic";

/** Indexable pages below the locale, most important first. */
const PAGES = ["", "/haqqimizda"];

/**
 * The landing page and the about page in each language, with hreflang alternates. The style guide, account pages
 * (noindex) and 404 pages are not listed. No `lastModified`: the content has no reliable change date to report.
 * Without SITE_URL the sitemap is empty (absolute URLs need a known host; robots.txt then blocks crawling anyway).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  const absolute = (path: string) => new URL(path, base).toString();
  return PAGES.flatMap((page) => {
    const languages = Object.fromEntries(Object.entries(languageAlternates(page)).map(([lang, path]) => [lang, absolute(path)]));
    return routing.locales.map((locale) => ({
      url: absolute(`/${locale}${page}`),
      changeFrequency: page ? ("monthly" as const) : ("weekly" as const),
      priority: page ? 0.6 : locale === routing.defaultLocale ? 1 : 0.9,
      alternates: { languages },
    }));
  });
}
