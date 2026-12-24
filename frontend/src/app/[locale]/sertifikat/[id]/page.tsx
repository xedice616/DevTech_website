import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { Container } from "@/components/ui/Container";
import { routing } from "@/i18n/routing";
import { getCertificate } from "@/lib/content";
import { CertificateView } from "./CertificateView";

type Params = { locale: string; id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, id } = await params;
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const result = await getCertificate(id, safe);
  const t = await getTranslations({ locale: safe, namespace: "certificates" });
  if (!result.ok) return { title: "DevTech", robots: { index: false, follow: false } };
  return { title: `${result.data.fullName} · ${t("verifiedTitle")}`, robots: { index: false, follow: true } };
}

export default async function CertificatePage({ params }: { params: Promise<Params> }) {
  const { locale, id } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);

  const result = await getCertificate(id, locale);
  if (!result.ok) notFound();
  const c = result.data;

  const t = await getTranslations("certificates");

  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "az-Latn-AZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const dateText = dateFmt.format(new Date(c.eventDate ?? c.issuedAt));

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const verifyUrl = `${host}/${locale}/sertifikat/${c.id}`;

  return (
    <PageShell homeHref={`/${locale}`}>
      <Container width="narrow" className="py-(--spacing-section)">
        <div className="mx-auto max-w-3xl">
          <div className="mb-5 flex items-center gap-2 text-sm font-medium text-accent">
            <span aria-hidden>✓</span>
            <span>{t("verifiedTitle")}</span>
          </div>
          <CertificateView
            data={{
              fullName: c.fullName,
              eventTitle: c.eventTitle,
              dateText,
              certNo: c.certNo,
              verifyUrl,
            }}
          />
          <p className="mt-4 text-sm text-fg-muted">
            {t("issued")}: {dateFmt.format(new Date(c.issuedAt))} · {t("number", { no: c.certNo })}
          </p>
        </div>
      </Container>
    </PageShell>
  );
}
