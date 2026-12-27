import type { MemberField } from "@/lib/api/types";

/** One lesson or event a member took part in. */
export interface Attendance {
  id: string;
  kind: "LESSON" | "EVENT";
  /** Lesson name as the mentor wrote it, or the event's title; null when neither was given. */
  title: string | null;
  date: string | null;
  field: MemberField | null;
  points: number;
  /** Set for events: the certificate that proves it, at /sertifikat/[id]. */
  certificateId: string | null;
}

interface LessonAward {
  id: string;
  points: number;
  reason: string | null;
  awardedAt: string;
  field: MemberField | null;
}
interface EventCertificate {
  id: string;
  eventTitle: string;
  eventDate: string | null;
  issuedAt: string;
}

/**
 * A member's history, newest first. Mentors award points for taking part in a lesson, so each lesson with points is one
 * the member attended (two awards for the same lesson on the same day are one lesson, and corrections with negative
 * points are not attendance). Events are the ones whose code the member entered to get a certificate.
 */
export function buildAttendance(awards: LessonAward[], certificates: EventCertificate[]): Attendance[] {
  const lessons = new Map<string, Attendance>();
  for (const award of awards) {
    if (award.points <= 0) continue;
    const key = [award.awardedAt, award.field, award.reason?.trim().toLocaleLowerCase("az")].join("|");
    const known = lessons.get(key);
    if (known) known.points += award.points;
    else lessons.set(key, { id: award.id, kind: "LESSON", title: award.reason?.trim() || null, date: award.awardedAt, field: award.field, points: award.points, certificateId: null });
  }
  const events = certificates.map<Attendance>((c) => ({
    id: c.id,
    kind: "EVENT",
    title: c.eventTitle || null,
    date: c.eventDate ?? c.issuedAt.slice(0, 10),
    field: null,
    points: 0,
    certificateId: c.id,
  }));
  return [...lessons.values(), ...events].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
