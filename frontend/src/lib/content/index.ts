import type { ApiResult, Faq, Partner, Person, PersonCategory, Project, Story, Track } from "@/lib/api/types";

/**
 * Static site content (replaces the former Spring Boot content API). DevTech is an informational site with no CMS —
 * content changes with a developer + deploy (ARCHITECTURE §16) — so the content lives here as typed, bilingual data
 * instead of in a database.
 *
 * PLACEHOLDER CONTENT: ported verbatim from the previous `R__content_*.sql` seed files. Every visible string is marked
 * "Nümunə" / "Sample" / "[Placeholder]" on purpose; no real people, organizations, photos or links. Replace with
 * approved real content before launch (see docs/CONTENT-GUIDE.md).
 *
 * Each getter mirrors the old server client (`getTracks`, `getPeople`, …) and returns the same `ApiResult<T[]>` shape,
 * so the section components are unchanged. Items are listed in display order.
 */

type ContentLocale = "az" | "en";
const toLocale = (lang: string): ContentLocale => (lang === "en" ? "en" : "az");

// ---------------------------------------------------------------------------- Tracks (Find your path)

interface TrackText {
  title: string;
  shortDescription: string | null;
  description: string | null;
  skills: string[];
}

const PLACEHOLDER_TRACK_DESC_AZ = "Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.";
const PLACEHOLDER_TRACK_DESC_EN = "This is placeholder text. The real track description will be added by the DevTech team.";

const TRACKS: { slug: string; level: Track["level"]; technologies: string[]; iconKey: string | null; az: TrackText; en: TrackText }[] = [
  {
    slug: "backend",
    level: "BEGINNER",
    technologies: ["Java", "Spring Boot", "PostgreSQL"],
    iconKey: "server",
    az: { title: "Nümunə: Backend inkişafı", shortDescription: "Server tərəfi tətbiqlərin necə qurulduğunu öyrən.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["API dizaynı", "Verilənlər bazası", "Testləşdirmə"] },
    en: { title: "Sample: Backend development", shortDescription: "Learn how server-side applications are built.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["API design", "Databases", "Testing"] },
  },
  {
    slug: "frontend",
    level: "BEGINNER",
    technologies: ["HTML", "CSS", "TypeScript", "React"],
    iconKey: "layout",
    az: { title: "Nümunə: Frontend inkişafı", shortDescription: "İstifadəçinin gördüyü interfeysləri qur.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Responsiv dizayn", "Əlçatanlıq", "Komponentlər"] },
    en: { title: "Sample: Frontend development", shortDescription: "Build the interfaces people see and use.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Responsive design", "Accessibility", "Components"] },
  },
  {
    slug: "mobile",
    level: "INTERMEDIATE",
    technologies: ["Kotlin", "Swift", "Flutter"],
    iconKey: "smartphone",
    az: { title: "Nümunə: Mobil inkişaf", shortDescription: "Telefonlar üçün tətbiqlər hazırla.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Mobil UI", "Offline iş", "Tətbiq mağazaları"] },
    en: { title: "Sample: Mobile development", shortDescription: "Create apps for phones.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Mobile UI", "Offline support", "App stores"] },
  },
  {
    slug: "data-ai",
    level: "INTERMEDIATE",
    technologies: ["Python", "SQL", "pandas"],
    iconKey: "chart",
    az: { title: "Nümunə: Data və süni intellekt", shortDescription: "Verilənlərdən nəticə çıxarmağı öyrən.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Data analizi", "Vizuallaşdırma", "Maşın öyrənməsi əsasları"] },
    en: { title: "Sample: Data and AI", shortDescription: "Learn to draw conclusions from data.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Data analysis", "Visualization", "Machine learning basics"] },
  },
];

export function getTracks(lang: string): ApiResult<Track[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: TRACKS.map((t) => ({
      slug: t.slug,
      locale,
      title: t[locale].title,
      shortDescription: t[locale].shortDescription,
      description: t[locale].description,
      skills: t[locale].skills,
      level: t.level,
      technologies: t.technologies,
      iconKey: t.iconKey,
    })),
  };
}

// ---------------------------------------------------------------------------- People (team, mentors, speakers)

interface PersonText {
  roleTitle: string;
  organization: string | null;
  bio: string | null;
}

const PLACEHOLDER_BIO_AZ = "Bu, nümunə mətnidir.";
const PLACEHOLDER_BIO_EN = "This is placeholder text.";

const PEOPLE: { slug: string; category: PersonCategory; fullName: string; az: PersonText; en: PersonText }[] = [
  { slug: "team-member-1", category: "TEAM", fullName: "[Placeholder] Team Member 1", az: { roleTitle: "Nümunə vəzifə", organization: null, bio: PLACEHOLDER_BIO_AZ }, en: { roleTitle: "Sample role", organization: null, bio: PLACEHOLDER_BIO_EN } },
  { slug: "team-member-2", category: "TEAM", fullName: "[Placeholder] Team Member 2", az: { roleTitle: "Nümunə vəzifə", organization: null, bio: PLACEHOLDER_BIO_AZ }, en: { roleTitle: "Sample role", organization: null, bio: PLACEHOLDER_BIO_EN } },
  { slug: "mentor-1", category: "MENTOR", fullName: "[Placeholder] Mentor 1", az: { roleTitle: "Nümunə mentor", organization: "Nümunə təşkilat", bio: PLACEHOLDER_BIO_AZ }, en: { roleTitle: "Sample mentor", organization: "Sample organization", bio: PLACEHOLDER_BIO_EN } },
  { slug: "speaker-1", category: "SPEAKER", fullName: "[Placeholder] Speaker 1", az: { roleTitle: "Nümunə spiker", organization: "Nümunə təşkilat", bio: PLACEHOLDER_BIO_AZ }, en: { roleTitle: "Sample speaker", organization: "Sample organization", bio: PLACEHOLDER_BIO_EN } },
];

export function getPeople(lang: string, categories: PersonCategory[]): ApiResult<Person[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PEOPLE.filter((p) => categories.includes(p.category)).map((p) => ({
      slug: p.slug,
      locale,
      category: p.category,
      fullName: p.fullName,
      roleTitle: p[locale].roleTitle,
      organization: p[locale].organization,
      bio: p[locale].bio,
      photoUrl: null,
      linkedinUrl: null,
      githubUrl: null,
      websiteUrl: null,
    })),
  };
}

// ---------------------------------------------------------------------------- Projects

interface ProjectText {
  title: string;
  summary: string | null;
  description: string | null;
}

const PROJECTS: { slug: string; status: Project["status"]; techStack: string[]; year: number | null; az: ProjectText; en: ProjectText }[] = [
  {
    slug: "sample-project-1",
    status: "ACTIVE",
    techStack: ["Java", "Spring Boot", "PostgreSQL"],
    year: 2026,
    az: { title: "Nümunə layihə 1", summary: "Qısa nümunə xülasə.", description: "Bu, nümunə mətnidir. Real layihə təsviri DevTech komandası tərəfindən əlavə olunacaq." },
    en: { title: "Sample project 1", summary: "A short placeholder summary.", description: "This is placeholder text. The real project description will be added by the DevTech team." },
  },
  {
    slug: "sample-project-2",
    status: "IN_DEVELOPMENT",
    techStack: ["TypeScript", "Next.js"],
    year: 2026,
    az: { title: "Nümunə layihə 2", summary: "Qısa nümunə xülasə.", description: "Bu, nümunə mətnidir. Real layihə təsviri DevTech komandası tərəfindən əlavə olunacaq." },
    en: { title: "Sample project 2", summary: "A short placeholder summary.", description: "This is placeholder text. The real project description will be added by the DevTech team." },
  },
];

export function getProjects(lang: string): ApiResult<Project[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PROJECTS.map((p) => ({
      slug: p.slug,
      locale,
      title: p[locale].title,
      summary: p[locale].summary,
      description: p[locale].description,
      status: p.status,
      techStack: p.techStack,
      coverImageUrl: null,
      repoUrl: null,
      liveUrl: null,
      year: p.year,
    })),
  };
}

// ---------------------------------------------------------------------------- Stories (activities + member stories)

interface StoryText {
  title: string;
  summary: string | null;
  body: string | null;
  location: string | null;
  subjectRole: string | null;
}

const STORIES: {
  slug: string;
  category: Story["category"];
  occurredOn: string | null;
  activityType: Story["activityType"];
  subjectName: string | null;
  az: StoryText;
  en: StoryText;
}[] = [
  {
    slug: "sample-workshop",
    category: "ACTIVITY",
    occurredOn: "2026-10-15",
    activityType: "WORKSHOP",
    subjectName: null,
    az: { title: "Nümunə: Seminar", summary: "Qısa nümunə xülasə.", body: "Bu, nümunə mətnidir.", location: "Nümunə məkan", subjectRole: null },
    en: { title: "Sample: Workshop", summary: "A short placeholder summary.", body: "This is placeholder text.", location: "Sample venue", subjectRole: null },
  },
  {
    slug: "sample-hackathon",
    category: "ACTIVITY",
    occurredOn: "2026-06-20",
    activityType: "HACKATHON",
    subjectName: null,
    az: { title: "Nümunə: Hakaton", summary: "Qısa nümunə xülasə.", body: "Bu, nümunə mətnidir.", location: "Nümunə məkan", subjectRole: null },
    en: { title: "Sample: Hackathon", summary: "A short placeholder summary.", body: "This is placeholder text.", location: "Sample venue", subjectRole: null },
  },
  {
    slug: "sample-member-story",
    category: "MEMBER_STORY",
    occurredOn: null,
    activityType: null,
    subjectName: "[Placeholder] Member",
    az: { title: "Nümunə: Üzv hekayəsi", summary: "Qısa nümunə xülasə.", body: "Bu, nümunə mətnidir.", location: null, subjectRole: "Nümunə rol" },
    en: { title: "Sample: Member story", summary: "A short placeholder summary.", body: "This is placeholder text.", location: null, subjectRole: "Sample role" },
  },
];

export function getStories(lang: string): ApiResult<Story[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: STORIES.map((s) => ({
      slug: s.slug,
      locale,
      category: s.category,
      title: s[locale].title,
      summary: s[locale].summary,
      body: s[locale].body,
      occurredOn: s.occurredOn,
      coverImageUrl: null,
      externalUrl: null,
      activityType: s.activityType,
      location: s[locale].location,
      subjectName: s.subjectName,
      subjectRole: s[locale].subjectRole,
      subjectPhotoUrl: null,
    })),
  };
}

// ---------------------------------------------------------------------------- Partners

const PARTNERS: { slug: string; name: string; tier: Partner["tier"]; az: string | null; en: string | null }[] = [
  { slug: "partner-a", name: "[Placeholder] Partner A", tier: "STRATEGIC", az: "Bu, nümunə mətnidir.", en: "This is placeholder text." },
  { slug: "partner-b", name: "[Placeholder] Partner B", tier: "SUPPORTER", az: "Bu, nümunə mətnidir.", en: "This is placeholder text." },
];

export function getPartners(lang: string): ApiResult<Partner[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PARTNERS.map((p) => ({
      slug: p.slug,
      locale,
      name: p.name,
      description: p[locale],
      logoUrl: null,
      websiteUrl: null,
      tier: p.tier,
    })),
  };
}

// ---------------------------------------------------------------------------- FAQ

const FAQS: { slug: string; az: { question: string; answer: string }; en: { question: string; answer: string } }[] = [
  { slug: "who-can-join", az: { question: "Nümunə sual: Kim qoşula bilər?", answer: "Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq." }, en: { question: "Sample question: Who can join?", answer: "Placeholder answer. The official answer will be added by the DevTech team." } },
  { slug: "is-it-free", az: { question: "Nümunə sual: İştirak ödənişlidirmi?", answer: "Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq." }, en: { question: "Sample question: Is participation paid?", answer: "Placeholder answer. The official answer will be added by the DevTech team." } },
  { slug: "how-to-start", az: { question: "Nümunə sual: Necə başlaya bilərəm?", answer: "Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq." }, en: { question: "Sample question: How can I get started?", answer: "Placeholder answer. The official answer will be added by the DevTech team." } },
];

export function getFaqs(lang: string): ApiResult<Faq[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: FAQS.map((f) => ({ slug: f.slug, locale, question: f[locale].question, answer: f[locale].answer })),
  };
}
