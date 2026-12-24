import type { MemberField } from "@/lib/api/types";

/** The five learning fields a member can register under. Order drives the field selects. */
export const MEMBER_FIELDS: readonly MemberField[] = [
  "frontend",
  "backendPython",
  "backendJava",
  "aiml",
  "embedded",
];

export function isMemberField(value: string): value is MemberField {
  return (MEMBER_FIELDS as readonly string[]).includes(value);
}
