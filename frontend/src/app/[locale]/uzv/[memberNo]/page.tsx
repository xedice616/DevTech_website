import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { AttendanceLine } from "@/components/members/AttendanceLine";
import { MemberPass } from "@/components/members/MemberPass";
import { ExternalLink } from "@/components/sections/shared";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { getAttendance, getLeaderboard, getPublicProfile } from "@/lib/content";
import { rank } from "@/lib/members/ranking";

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

export default async function PublicProfilePage({ params }: { params: Promise<Params> }) {
  const { locale, memberNo } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);

  const no = Number.parseInt(memberNo, 10);
  if (!Number.isFinite(no)) notFound();
  const [result, leaderboard] = await Promise.all([getPublicProfile(no), getLeaderboard()]);
  if (!result.ok) notFound();
  const p = result.data;
  const community = leaderboard.ok ? leaderboard.data : [];
  const memberId = community.find((m) => m.memberNo === no)?.memberId;
  const attendance = memberId ? await getAttendance(memberId, no, locale) : ({ ok: false } as const);
  const place = rank(community, [], "all").places.find((x) => x.members.some((m) => m.memberNo === no))?.place ?? null;

  const t = await getTranslations("profile");
  const ta = await getTranslations("attendance");
  const links = [
    { href: p.linkedinUrl, icon: "linkedin", label: "LinkedIn" },
    { href: p.githubUrl, icon: "github", label: "GitHub" },
    { href: p.websiteUrl, icon: "globe", label: t("website") },
  ] as const;
  const hasLinks = links.some((link) => link.href);

  return (
    <PageShell homeHref={`/${locale}`}>
      <div className="surface-dark profile">
        <Container>
          <div className={cn("profile__top", !p.bio && !hasLinks && "profile__top--solo")}>
            <MemberPass member={p} attended={attendance.ok ? attendance.data.length : 0} place={place} community={community} />
            {(p.bio || hasLinks) && (
              <div className="profile__about">
                {p.bio && <p className="whitespace-pre-line text-lead">{p.bio}</p>}
                {hasLinks && (
                  <ul className="flex flex-wrap gap-3">
                    {links.map(
                      ({ href, icon, label }) =>
                        href && (
                          <li key={icon}>
                            <ExternalLink href={href} className={buttonClasses({ variant: "secondary" })}>
                              <Icon name={icon} className="size-4.5" />
                              {label}
                            </ExternalLink>
                          </li>
                        ),
                    )}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Container>
      </div>
      <div className="surface-light sec">
        <Container>
          <section aria-labelledby="attendance-heading" className="profile__line profile__line--wide">
            <h2 id="attendance-heading" className="wide text-h1">
              {ta("publicTitle")}
            </h2>
            <AttendanceLine items={attendance.ok ? attendance.data : []} empty={attendance.ok ? ta("emptyPublic") : ta("unavailable")} />
          </section>
          <Link href={`/${locale}#leaderboard`} className="link mt-10">
            {t("backToRanking")}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </Container>
      </div>
    </PageShell>
  );
}
