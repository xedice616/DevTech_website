/**
 * Response shapes of the content API (docs/API.md → "Response fields"). Field names are the API's camelCase JSON;
 * enum fields are codes translated by the frontend (messages `enums.*`). Optional fields are `null` when absent.
 */

export type ContentLocale = "az" | "en";

export type TrackLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type PersonCategory = "TEAM" | "MENTOR" | "SPEAKER";
export type ProjectStatus = "IN_DEVELOPMENT" | "ACTIVE" | "COMPLETED";
export type StoryCategory = "ACTIVITY" | "MEMBER_STORY";
export type ActivityType = "WORKSHOP" | "HACKATHON" | "IDEATHON" | "EVENT" | "COLLABORATION";
export type PartnerTier = "STRATEGIC" | "PARTNER" | "SUPPORTER";

export interface Track {
  slug: string;
  locale: ContentLocale;
  title: string;
  shortDescription: string | null;
  description: string | null;
  skills: string[];
  level: TrackLevel;
  technologies: string[];
  iconKey: string | null;
}

export interface Person {
  slug: string;
  locale: ContentLocale;
  /** Single-valued by design (ARCHITECTURE §18, Phase 1 notes). */
  category: PersonCategory;
  fullName: string;
  roleTitle: string;
  organization: string | null;
  /** Short one-line summary shown on the card. */
  summary: string | null;
  /** Full text shown in the details dialog. */
  bio: string | null;
  photoUrl: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  /** Highlighted at the top of the team section (the chair). */
  featured: boolean;
}

export interface Project {
  slug: string;
  locale: ContentLocale;
  title: string;
  summary: string | null;
  /** The problem the project addresses, shown as its own block in the detail dialog. */
  problem: string | null;
  /** The proposed technical solution, shown as its own block in the detail dialog. */
  solution: string | null;
  description: string | null;
  status: ProjectStatus;
  techStack: string[];
  coverImageUrl: string | null;
  /** Key for a built-in themed illustration drawn when there is no coverImageUrl (e.g. "bus", "parking", "route"). */
  visualKey: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  year: number | null;
}

export interface Story {
  slug: string;
  locale: ContentLocale;
  category: StoryCategory;
  title: string;
  summary: string | null;
  body: string | null;
  /** ISO date (yyyy-mm-dd); activities only. */
  occurredOn: string | null;
  coverImageUrl: string | null;
  /** Extra photos shown as a gallery grid in the detail dialog; empty when there are none. */
  galleryImageUrls: string[];
  externalUrl: string | null;
  activityType: ActivityType | null;
  location: string | null;
  subjectName: string | null;
  subjectRole: string | null;
  subjectPhotoUrl: string | null;
}

export interface Partner {
  slug: string;
  locale: ContentLocale;
  name: string;
  description: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  tier: PartnerTier;
}

export interface Faq {
  slug: string;
  locale: ContentLocale;
  question: string;
  answer: string;
}

/** The five learning fields a member can belong to (mirrors the active direction keys in `config/directions`). */
export type MemberField = "aiml" | "backendPython" | "backendJava" | "frontend" | "embedded";

/** One row of the members leaderboard — ranking data only; a member's email is never exposed to the public site. */
export interface LeaderboardEntry {
  memberId: string;
  memberNo: number;
  fullName: string;
  field: MemberField;
  major: string | null;
  totalPoints: number;
  awards: number;
}

/**
 * A registered student's public profile (shown at /uzv/[memberNo] and, for the owner, on /profil).
 * Editable by the owner; never carries an email. Points/ranking are read-only.
 */
export interface PublicProfile {
  memberNo: number;
  fullName: string;
  field: MemberField;
  major: string | null;
  bio: string | null;
  avatarUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  totalPoints: number;
}

/** A certificate shown in a student's own profile list (resolved to the active locale). */
export interface MyCertificate {
  id: string;
  certNo: number;
  eventTitle: string;
  eventDate: string | null;
  issuedAt: string;
}

/** A publicly verifiable certificate (no email, no event code), resolved to the active locale. */
export interface CertificatePublic {
  id: string;
  certNo: number;
  memberNo: number;
  fullName: string;
  eventTitle: string;
  eventDate: string | null;
  issuedAt: string;
}

/** One points award in a member's public history (date + reason + amount; no mentor identity or email). */
export interface PointLogEntry {
  id: string;
  memberId: string;
  points: number;
  reason: string | null;
  awardedAt: string;
  field: MemberField | null;
}

/** Result of one content request: a failed request affects only its own section (ARCHITECTURE §5). */
export type ApiResult<T> = { ok: true; data: T } | { ok: false };
