import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { routing } from "@/i18n/routing";
import { localeMetadata } from "@/lib/seo";
import { fraunces, onest } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return localeMetadata(hasLocale(routing.locales, locale) ? locale : routing.defaultLocale);
}

export const viewport: Viewport = {
  themeColor: "#05080f", // deep black — matches the dark header and the new logo background
};

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    // suppressHydrationWarning: the gate script below sets data-intro-seen before React hydrates (it reads
    // sessionStorage / reduced-motion, which the server cannot know), so the html attributes differ by design.
    <html lang={locale} className={`${onest.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body>
        {/* Runs before paint: if the cinematic entrance was already seen this session, or motion is reduced, mark
            the document so CSS hides the overlay with no flash. See components/hero/HeroIntro.tsx. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('devtech-intro-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.setAttribute('data-intro-seen','')}}catch(e){}",
          }}
        />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {/* Privacy-friendly visitor counts (no cookies); data shows in the Vercel dashboard → Analytics. */}
        <Analytics />
      </body>
    </html>
  );
}
