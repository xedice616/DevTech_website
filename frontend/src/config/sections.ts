/**
 * The single source of truth for the landing-page sections: order, anchor ids and navigation placement. Anchors are
 * language-independent. Labels live in messages under `nav.<id>`.
 *
 * The order tells one story, from night to day and back: who we are, what you can learn, what gets built, what happens,
 * who is here, who supports it, and the open place at the end.
 */
export const SECTIONS = [
  { id: "home", inHeader: false },
  { id: "about", inHeader: false },
  { id: "paths", inHeader: true },
  { id: "projects", inHeader: true },
  { id: "stories", inHeader: true },
  { id: "team", inHeader: false },
  { id: "mentors", inHeader: false },
  { id: "leaderboard", inHeader: true },
  { id: "partners", inHeader: false },
  { id: "faq", inHeader: false },
  { id: "contact", inHeader: false },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const SECTION_IDS: readonly SectionId[] = SECTIONS.map((s) => s.id);
export const HEADER_SECTIONS = SECTIONS.filter((s) => s.inHeader);
export const FOOTER_SECTIONS = SECTIONS.filter((s) => s.id !== "home" && s.id !== "contact");

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}
