import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import type { MemberField } from "@/lib/api/types";
import { routing } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import type { MemberRow } from "@/lib/supabase/types";
import { CertificateClaim } from "./CertificateClaim";
import { ProfileForm } from "./ProfileForm";
import { signOutStudent } from "./actions";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safe, namespace: "profile" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  const t = await getTranslations("profile");
  const tf = await getTranslations("leaderboard");
  const tc = await getTranslations("certificates");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware guarantees a session here; guard anyway.
  const { data: member } = user
    ? await supabase
        .from("members")
        .select("id, member_no, full_name, field, major, bio, avatar_url, github_url, linkedin_url, website_url")
        .eq("user_id", user.id)
        .maybeSingle<
          Pick<
            MemberRow,
            | "id"
            | "member_no"
            | "full_name"
            | "field"
            | "major"
            | "bio"
            | "avatar_url"
            | "github_url"
            | "linkedin_url"
            | "website_url"
          >
        >()
    : { data: null };

  // No member row (e.g. an admin without a member profile) — show a gentle notice rather than a broken form.
  if (!user || !member) {
    return (
      <PageShell homeHref={`/${locale}`}>
        <Container width="narrow" className="py-(--spacing-section)">
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface-muted p-6 sm:p-8 text-center">
            <h1 className="font-display text-h2 font-medium">{t("title")}</h1>
            <p className="mt-3 text-fg-muted">{t("noProfile")}</p>
            <form action={signOutStudent.bind(null, locale)} className="mt-6">
              <button type="submit" className={buttonClasses({ variant: "secondary" })}>
                {t("signOut")}
              </button>
            </form>
          </div>
        </Container>
      </PageShell>
    );
  }

  const { data: lb } = await supabase
    .from("leaderboard")
    .select("total_points")
    .eq("member_no", member.member_no)
    .maybeSingle<{ total_points: number }>();
  const totalPoints = lb?.total_points ?? 0;

  const { data: certificates } = await supabase.rpc("get_my_certificates");
  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "az-Latn-AZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fmtDate = (d: string | null) => (d ? dateFmt.format(new Date(d)) : "");

  return (
    <PageShell homeHref={`/${locale}`}>
      <Container width="narrow" className="py-(--spacing-section)">
        <div className="mx-auto max-w-xl">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-h2 font-medium">{member.full_name}</h1>
              <p className="mt-1 flex items-center gap-3 text-fg-muted">
                <span>#{member.member_no}</span>
                <span aria-hidden>·</span>
                <span>{tf(`fields.${member.field as MemberField}`)}</span>
              </p>
            </div>
            <form action={signOutStudent.bind(null, locale)}>
              <button type="submit" className={buttonClasses({ variant: "secondary", size: "md" })}>
                {t("signOut")}
              </button>
            </form>
          </header>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-surface-muted p-5">
              <p className="font-display text-display font-medium text-accent">{totalPoints}</p>
              <p className="mt-1 text-sm text-fg-muted">{t("totalPoints")}</p>
            </div>
            <Link
              href={`/${locale}/uzv/${member.member_no}`}
              className="flex flex-col justify-center rounded-2xl border border-line bg-surface-muted p-5 transition-colors hover:border-accent"
            >
              <span className="font-medium text-fg">{t("viewPublic")}</span>
              <span className="mt-1 text-sm text-fg-muted">/uzv/{member.member_no}</span>
            </Link>
          </div>

          <section className="mt-8 rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">
            <h2 className="font-display text-h3 font-medium">{t("editTitle")}</h2>
            <p className="mt-1 text-sm text-fg-muted">{t("editIntro")}</p>
            <div className="mt-6">
              <ProfileForm
                userId={user.id}
                initial={{
                  major: member.major,
                  bio: member.bio,
                  avatarUrl: member.avatar_url,
                  githubUrl: member.github_url,
                  linkedinUrl: member.linkedin_url,
                  websiteUrl: member.website_url,
                }}
              />
            </div>
          </section>

          <section className="mt-8 rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">
            <h2 className="font-display text-h3 font-medium">{tc("sectionTitle")}</h2>
            <p className="mt-1 text-sm text-fg-muted">{tc("sectionIntro")}</p>

            <div className="mt-6">
              <CertificateClaim locale={locale} />
            </div>

            {certificates && certificates.length > 0 ? (
              <ul className="mt-6 flex flex-col gap-3">
                {certificates.map((c) => {
                  const title =
                    (locale === "en" ? c.title_en ?? c.title_az : c.title_az ?? c.title_en) ?? "";
                  return (
                    <li key={c.id}>
                      <Link
                        href={`/${locale}/sertifikat/${c.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-accent"
                      >
                        <span className="font-medium text-fg">{title}</span>
                        <span className="text-sm text-fg-muted">
                          {fmtDate(c.event_date)} · {tc("number", { no: c.cert_no })}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-fg-muted">{tc("empty")}</p>
            )}
          </section>
        </div>
      </Container>
    </PageShell>
  );
}
