import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { routing } from "@/i18n/routing";
import { getCertificate } from "@/lib/content";
import { formatDate } from "@/lib/format";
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

  const issued = formatDate(c.issuedAt.slice(0, 10), locale) ?? "";
  const dateText = formatDate(c.eventDate, locale) ?? issued;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const verifyUrl = `${host}/${locale}/sertifikat/${c.id}`;

  return (
    <PageShell homeHref={`/${locale}`}>
      <div className="surface-dark certificate">
        <Container>
          <div className="certificate__head">
            <h1 className="wide text-h2">{t("verifiedTitle")}</h1>
            <p className="text-fg-muted">
              {t("number", { no: c.certNo })}. {t("issued")}: {issued}
            </p>
          </div>
          <CertificateView data={{ fullName: c.fullName, eventTitle: c.eventTitle, dateText, certNo: c.certNo, verifyUrl }} />
          <Link href={`/${locale}/uzv/${c.memberNo}`} className="link mt-8">
            {t("toProfile", { name: c.fullName })}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </Container>
      </div>
    </PageShell>
  );
}
