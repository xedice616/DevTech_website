import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { AttendanceLine } from "@/components/members/AttendanceLine";
import { MemberPass } from "@/components/members/MemberPass";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { MemberField } from "@/lib/api/types";
import { routing } from "@/i18n/routing";
import { getAttendance, getLeaderboard } from "@/lib/content";
import { rank } from "@/lib/members/ranking";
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
  const tc = await getTranslations("certificates");
  const ta = await getTranslations("attendance");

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
        <div className="surface-dark">
          <Container className="grid min-h-[70svh] content-center justify-items-start py-(--spacing-section)">
            <h1 className="wide text-h1">{t("title")}</h1>
            <p className="lead mt-4">{t("noProfile")}</p>
            <form action={signOutStudent.bind(null, locale)} className="mt-8">
              <button type="submit" className={buttonClasses({ variant: "secondary" })}>
                {t("signOut")}
              </button>
            </form>
          </Container>
        </div>
      </PageShell>
    );
  }

  const [attendance, leaderboard] = await Promise.all([getAttendance(member.id, member.member_no, locale), getLeaderboard()]);
  const community = leaderboard.ok ? leaderboard.data : [];
  const totalPoints = community.find((m) => m.memberNo === member.member_no)?.totalPoints ?? 0;
  const place = rank(community, [], "all").places.find((p) => p.members.some((m) => m.memberNo === member.member_no))?.place ?? null;
  const joined = attendance.ok ? attendance.data : [];
  const certificates = joined.filter((item) => item.certificateId);

  return (
    <PageShell homeHref={`/${locale}`}>
      <div className="surface-dark profile">
        <Container>
          <div className="profile__top">
            <MemberPass
              member={{
                memberNo: member.member_no,
                fullName: member.full_name,
                field: member.field as MemberField,
                major: member.major,
                avatarUrl: member.avatar_url,
                totalPoints,
              }}
              attended={joined.length}
              place={place}
              community={community}
            />
            <section id="sertifikat" aria-labelledby="certificate-heading" className="claim">
              <h2 id="certificate-heading" className="wide text-h2">
                {tc("claimTitle")}
              </h2>
              <p className="mt-3 text-fg-muted">{tc("sectionIntro")}</p>
              <CertificateClaim locale={locale} />
              {certificates.length > 0 && (
                <>
                  <h3 className="mt-8 font-semibold">{tc("mine", { count: certificates.length })}</h3>
                  <ul className="claim__mine">
                    {certificates.map((item) => (
                      <li key={item.id}>
                        <Link href={`/${locale}/sertifikat/${item.certificateId}`}>
                          <span>{item.title}</span>
                          <Icon name="arrowRight" className="size-4.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
          <div className="profile__bar">
            <Link href={`/${locale}/uzv/${member.member_no}`} className="link">
              {t("viewPublic")}
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <form action={signOutStudent.bind(null, locale)}>
              <button type="submit" className="link">
                {t("signOut")}
              </button>
            </form>
          </div>
        </Container>
      </div>

      <div className="surface-light sec">
        <Container className="grid-12 profile__main">
          <section aria-labelledby="attendance-heading" className="profile__line">
            <h2 id="attendance-heading" className="wide text-h1">
              {ta("title")}
            </h2>
            <p className="lead mt-4">{ta("intro")}</p>
            <AttendanceLine items={joined} empty={attendance.ok ? ta("emptyOwn") : ta("unavailable")} />
          </section>
          <section aria-labelledby="edit-heading" className="profile__edit surface-ice">
            <h2 id="edit-heading" className="wide text-h3">
              {t("editTitle")}
            </h2>
            <p className="mt-2 text-fg-muted">{t("editIntro")}</p>
            <div className="mt-6">
              <ProfileForm
                userId={user.id}
                name={member.full_name}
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
        </Container>
      </div>
    </PageShell>
  );
}
