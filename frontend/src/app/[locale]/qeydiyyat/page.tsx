import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { Container } from "@/components/ui/Container";
import { routing } from "@/i18n/routing";
import { RegisterForm } from "./RegisterForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safe, namespace: "auth" });
  return { title: t("registerTitle"), robots: { index: false, follow: false } };
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  const t = await getTranslations("auth");

  return (
    <PageShell homeHref={`/${locale}`}>
      <Container width="narrow" className="py-(--spacing-section)">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">
          <h1 className="font-display text-h2 font-medium">{t("registerTitle")}</h1>
          <p className="mt-2 text-fg-muted">{t("registerIntro")}</p>
          <RegisterForm />
          <p className="mt-6 text-center text-sm text-fg-muted">
            {t("haveAccount")}{" "}
            <Link href={`/${locale}/giris`} className="font-medium text-accent hover:underline">
              {t("loginCta")}
            </Link>
          </p>
        </div>
      </Container>
    </PageShell>
  );
}
