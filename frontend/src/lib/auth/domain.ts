/**
 * Student registration is restricted to the university email domain (confirmed with the owner).
 * This suffix is checked in three places — the register form (hint), the register Server Action
 * (enforced), and a Postgres trigger on `auth.users` (defense-in-depth) — so keep them in sync.
 */
export const STUDENT_EMAIL_DOMAIN = "std.beu.edu.az";

/** True when `email` is a well-formed address at the university student domain (case-insensitive). */
export function isStudentEmail(email: string): boolean {
  const value = email.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+$/.test(value) && value.endsWith(`@${STUDENT_EMAIL_DOMAIN}`);
}
