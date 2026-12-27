import { type Attendance, buildAttendance } from "@/lib/members/attendance";
import type {
  ActivityType,
  ApiResult,
  CertificatePublic,
  Faq,
  LeaderboardEntry,
  MemberField,
  Partner,
  PartnerTier,
  Person,
  PointLogEntry,
  PublicProfile,
  PersonCategory,
  Project,
  ProjectStatus,
  Story,
  StoryCategory,
  Track,
  TrackLevel,
} from "@/lib/api/types";
import { createClient } from "@/lib/supabase/server";
import type { FaqRow, PartnerRow, PersonRow, ProjectRow, StoryRow, TrackRow } from "@/lib/supabase/types";

/**
 * Site content, read from Supabase (Postgres) and edited from the /admin panel. Each row stores locale-agnostic
 * fields plus `_az` / `_en` text columns; these getters resolve the requested locale and return the same
 * `ApiResult<T[]>` shape the section components already consume. Only published rows are returned to the public
 * site; a query error degrades gracefully to `{ ok: false }` so one failing section never breaks the page.
 */

type ContentLocale = "az" | "en";
const toLocale = (lang: string): ContentLocale => (lang === "en" ? "en" : "az");

/** Pick the value for the active locale from an az/en pair. */
const pick = <T>(locale: ContentLocale, az: T, en: T): T => (locale === "az" ? az : en);

/** How many "coming soon" placeholder cards the team section shows after the real members. */
export const TEAM_RESERVED_SLOTS = 0;

// ---------------------------------------------------------------------------- Tracks (Find your path)

export async function getTracks(lang: string): Promise<ApiResult<Track[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tracks")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as TrackRow[]).map((t) => ({
      slug: t.slug,
      locale,
      title: pick(locale, t.title_az, t.title_en) ?? "",
      shortDescription: pick(locale, t.short_description_az, t.short_description_en),
      description: pick(locale, t.description_az, t.description_en),
      skills: pick(locale, t.skills_az, t.skills_en) ?? [],
      level: t.level as TrackLevel,
      technologies: t.technologies ?? [],
      iconKey: t.icon_key,
    })),
  };
}

// ---------------------------------------------------------------------------- People (team, mentors, speakers)

export async function getPeople(lang: string, categories: PersonCategory[]): Promise<ApiResult<Person[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("people")
    .select("*")
    .eq("published", true)
    .in("category", categories)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as PersonRow[]).map((p) => ({
      slug: p.slug,
      locale,
      category: p.category as PersonCategory,
      fullName: pick(locale, p.full_name_az, p.full_name_en) ?? p.full_name,
      roleTitle: pick(locale, p.role_title_az, p.role_title_en) ?? "",
      organization: pick(locale, p.organization_az, p.organization_en),
      summary: pick(locale, p.summary_az, p.summary_en),
      bio: pick(locale, p.bio_az, p.bio_en),
      photoUrl: p.photo_url,
      linkedinUrl: p.linkedin_url,
      githubUrl: p.github_url,
      instagramUrl: p.instagram_url,
      websiteUrl: p.website_url,
      featured: p.featured,
    })),
  };
}

// ---------------------------------------------------------------------------- Projects

export async function getProjects(lang: string): Promise<ApiResult<Project[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as ProjectRow[]).map((p) => ({
      slug: p.slug,
      locale,
      title: pick(locale, p.title_az, p.title_en) ?? "",
      summary: pick(locale, p.summary_az, p.summary_en),
      problem: pick(locale, p.problem_az, p.problem_en),
      solution: pick(locale, p.solution_az, p.solution_en),
      description: pick(locale, p.description_az, p.description_en),
      status: p.status as ProjectStatus,
      techStack: p.tech_stack ?? [],
      coverImageUrl: p.cover_image_url,
      visualKey: p.visual_key,
      repoUrl: p.repo_url,
      liveUrl: p.live_url,
      year: p.year,
    })),
  };
}

// ---------------------------------------------------------------------------- Stories (activities + member stories)

export async function getStories(lang: string): Promise<ApiResult<Story[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stories")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as StoryRow[]).map((s) => ({
      slug: s.slug,
      locale,
      category: s.category as StoryCategory,
      title: pick(locale, s.title_az, s.title_en) ?? "",
      summary: pick(locale, s.summary_az, s.summary_en),
      body: pick(locale, s.body_az, s.body_en),
      occurredOn: s.occurred_on,
      coverImageUrl: s.cover_image_url,
      galleryImageUrls: s.gallery_image_urls ?? [],
      externalUrl: s.external_url,
      activityType: (s.activity_type as ActivityType | null) ?? null,
      location: pick(locale, s.location_az, s.location_en),
      subjectName: s.subject_name,
      subjectRole: pick(locale, s.subject_role_az, s.subject_role_en),
      subjectPhotoUrl: s.subject_photo_url,
    })),
  };
}

// ---------------------------------------------------------------------------- Partners

export async function getPartners(lang: string): Promise<ApiResult<Partner[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partners")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as PartnerRow[]).map((p) => ({
      slug: p.slug,
      locale,
      name: p.name,
      description: pick(locale, p.description_az, p.description_en),
      logoUrl: p.logo_url,
      websiteUrl: p.website_url,
      tier: p.tier as PartnerTier,
    })),
  };
}

// ---------------------------------------------------------------------------- FAQ

export async function getFaqs(lang: string): Promise<ApiResult<Faq[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: (data as FaqRow[]).map((f) => ({
      slug: f.slug,
      locale,
      question: pick(locale, f.question_az, f.question_en) ?? "",
      answer: pick(locale, f.answer_az, f.answer_en) ?? "",
    })),
  };
}

// ---------------------------------------------------------------------------- Leaderboard (member points)

/**
 * The public members leaderboard, read from the `leaderboard` view (ranking data only — never emails). Members are
 * returned highest points first, name as a stable tiebreak. The UI groups them by field and computes the ranks.
 */
export async function getLeaderboard(): Promise<ApiResult<LeaderboardEntry[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leaderboard")
    .select("member_id, member_no, full_name, field, major, total_points, awards")
    .order("total_points", { ascending: false })
    .order("full_name", { ascending: true });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: data.map((r) => ({
      memberId: r.member_id,
      memberNo: r.member_no,
      fullName: r.full_name,
      field: r.field as MemberField,
      major: r.major,
      totalPoints: r.total_points ?? 0,
      awards: r.awards ?? 0,
    })),
  };
}

/**
 * Every member's public points history (date + reason + amount), newest first. Carries no mentor identity or
 * email. The leaderboard section groups these by member so a visitor can see when and why someone earned points.
 */
export async function getPointLog(): Promise<ApiResult<PointLogEntry[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("point_log")
    .select("id, member_id, points, reason, awarded_at, field")
    .order("awarded_at", { ascending: false });
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: data.map((r) => ({
      id: r.id,
      memberId: r.member_id,
      points: r.points,
      reason: r.reason,
      awardedAt: r.awarded_at,
      field: (r.field as MemberField | null) ?? null,
    })),
  };
}

// ---------------------------------------------------------------------------- Public member profile

/**
 * A single registered student's public profile, read by member number from the `public_profiles` view
 * (no email). Returns `{ ok: false }` when the number matches no profile, so the page can 404.
 */
export async function getPublicProfile(memberNo: number): Promise<ApiResult<PublicProfile>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_profiles")
    .select(
      "member_no, full_name, field, major, bio, avatar_url, github_url, linkedin_url, website_url, total_points",
    )
    .eq("member_no", memberNo)
    .maybeSingle();
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: {
      memberNo: data.member_no,
      fullName: data.full_name,
      field: data.field as MemberField,
      major: data.major,
      bio: data.bio,
      avatarUrl: data.avatar_url,
      githubUrl: data.github_url,
      linkedinUrl: data.linkedin_url,
      websiteUrl: data.website_url,
      totalPoints: data.total_points ?? 0,
    },
  };
}

// ---------------------------------------------------------------------------- Attendance

/**
 * The lessons and events a member took part in, for their profile. Read from the public views only: lessons from the
 * points history, events from claimed certificates (never the events table, whose codes stay secret).
 */
export async function getAttendance(memberId: string, memberNo: number, lang: string): Promise<ApiResult<Attendance[]>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const [awards, certificates] = await Promise.all([
    supabase.from("point_log").select("id, points, reason, awarded_at, field").eq("member_id", memberId),
    supabase.from("certificate_public").select("id, title_az, title_en, event_date, issued_at").eq("member_no", memberNo),
  ]);
  if (awards.error || certificates.error) return { ok: false };
  return {
    ok: true,
    data: buildAttendance(
      awards.data.map((r) => ({ id: r.id, points: r.points, reason: r.reason, awardedAt: r.awarded_at, field: r.field as MemberField | null })),
      certificates.data.map((c) => ({
        id: c.id,
        eventTitle: pick(locale, c.title_az, c.title_en) ?? c.title_az ?? c.title_en ?? "",
        eventDate: c.event_date,
        issuedAt: c.issued_at,
      })),
    ),
  };
}

// ---------------------------------------------------------------------------- Certificate (public verify)

/**
 * A single publicly verifiable certificate, read by its id from the `certificate_public` view
 * (no email, no event code). Returns `{ ok: false }` when the id matches nothing, so the page can 404.
 */
export async function getCertificate(id: string, lang: string): Promise<ApiResult<CertificatePublic>> {
  const locale = toLocale(lang);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("certificate_public")
    .select("id, cert_no, member_no, full_name, title_az, title_en, event_date, issued_at")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return { ok: false };
  return {
    ok: true,
    data: {
      id: data.id,
      certNo: data.cert_no,
      memberNo: data.member_no,
      fullName: data.full_name,
      eventTitle: pick(locale, data.title_az, data.title_en) ?? data.title_az ?? data.title_en ?? "",
      eventDate: data.event_date,
      issuedAt: data.issued_at,
    },
  };
}
