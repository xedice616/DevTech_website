import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { Container } from "@/components/ui/Container";
import { routing } from "@/i18n/routing";
import { getPublicProfile } from "@/lib/content";

type Params = { locale: string; memberNo: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, memberNo } = await params;
  const no = Number.parseInt(memberNo, 10);
  const result = Number.isFinite(no) ? await getPublicProfile(no) : ({ ok: false } as const);
  if (!result.ok) return { title: "DevTech" };
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safe, namespace: "profile" });
  return { title: `${result.data.fullName} · ${t("publicTitle")}` };
}

function SocialLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-full border border-line px-4 py-2 text-sm text-fg transition-colors hover:border-accent"
    >
      {label}
    </a>
  );
}

export default async function PublicProfilePage({ params }: { params: Promise<Params> }) {
  const { locale, memberNo } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);

  const no = Number.parseInt(memberNo, 10);
  if (!Number.isFinite(no)) notFound();
  const result = await getPublicProfile(no);
  if (!result.ok) notFound();
  const p = result.data;

  const t = await getTranslations("profile");
  const tf = await getTranslations("leaderboard");

  return (
    <PageShell homeHref={`/${locale}`}>
      <Container width="narrow" className="py-(--spacing-section)">
        <article className="mx-auto max-w-xl rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">
          <div className="flex items-center gap-5">
            {p.avatarUrl ? (
              <Image
                src={p.avatarUrl}
                alt=""
                width={88}
                height={88}
                className="size-[88px] shrink-0 rounded-full object-cover"
                unoptimized
              />
            ) : (
              <div className="grid size-[88px] shrink-0 place-items-center rounded-full bg-accent/15 font-display text-h2 font-medium text-accent">
                {p.fullName.charAt(0)}
              </div>
            )}
            <div>
              <h1 className="font-display text-h2 font-medium">{p.fullName}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-fg-muted">
                <span>#{p.memberNo}</span>
                <span aria-hidden>·</span>
                <span>{tf(`fields.${p.field}`)}</span>
                {p.major && (
                  <>
                    <span aria-hidden>·</span>
                    <span>{p.major}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="mt-6 inline-flex items-baseline gap-2 rounded-xl border border-line px-4 py-2">
            <span className="font-display text-h3 font-medium text-accent">{p.totalPoints}</span>
            <span className="text-sm text-fg-muted">{t("totalPoints")}</span>
          </div>

          {p.bio && <p className="mt-6 whitespace-pre-line text-fg">{p.bio}</p>}

          {(p.linkedinUrl || p.githubUrl || p.websiteUrl) && (
            <div className="mt-6 flex flex-wrap gap-2">
              {p.linkedinUrl && <SocialLink href={p.linkedinUrl} label="LinkedIn" />}
              {p.githubUrl && <SocialLink href={p.githubUrl} label="GitHub" />}
              {p.websiteUrl && <SocialLink href={p.websiteUrl} label={t("website")} />}
            </div>
          )}
        </article>
      </Container>
    </PageShell>
  );
}
