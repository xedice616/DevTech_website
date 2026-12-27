import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthLayout } from "@/components/account/AuthLayout";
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
    <AuthLayout
      locale={locale}
      title={t("registerTitle")}
      intro={t("registerIntro")}
      note={t("registerNote")}
      footer={
        <>
          {t("haveAccount")}{" "}
          <Link href={`/${locale}/giris`} className="font-semibold text-accent underline underline-offset-4">
            {t("loginCta")}
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
