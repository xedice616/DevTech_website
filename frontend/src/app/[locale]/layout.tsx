import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { routing } from "@/i18n/routing";
import { MOTION_BOOT_SCRIPT } from "@/lib/lights/motion";
import { localeMetadata } from "@/lib/seo";
import { archivo, onest } from "../fonts";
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
    // suppressHydrationWarning: the script below marks the document before React hydrates (it reads localStorage and
    // the reduced-motion setting, which the server cannot know), so the html attributes differ by design.
    <html lang={locale} data-scroll-behavior="smooth" className={`${onest.variable} ${archivo.variable}`} suppressHydrationWarning>
      <body>
        {/* Runs before paint: `js` lets CSS start scroll-linked type at its narrow width without ever hiding it when
            scripts fail; `still` freezes everything that moves by itself (see lib/lights/motion.ts). */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {/* Privacy-friendly visitor counts (no cookies); data shows in the Vercel dashboard → Analytics. */}
        <Analytics />
      </body>
    </html>
  );
}
