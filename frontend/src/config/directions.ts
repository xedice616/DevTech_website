/**
 * The rows of #paths, each with a link to its WhatsApp group. This is the single place to manage the links: replace a
 * `whatsappUrl` here to point a row at a different group. `null` renders "coming soon" without a link (no placeholder
 * link is ever used as a working destination).
 *
 * `key` maps to the bilingual title/description under `paths.directions.<key>` in messages/{az,en}.json.
 */
export type DirectionKey =
  | "backendPython"
  | "backendJava"
  | "frontend"
  | "embedded"
  | "aiml"
  | "mobile"
  | "uxui";

export interface Direction {
  key: DirectionKey;
  whatsappUrl: string | null;
  /** Technologies, the same in both languages (proper nouns). */
  tech: string[];
  /** Slugs of the team members who mentor it (people in /admin); a slug that no longer exists is simply not shown. */
  mentors: string[];
}

export const DIRECTIONS: Direction[] = [
  { key: "backendPython", whatsappUrl: "https://chat.whatsapp.com/DP9KrjywkspB9z9droQlpv?s=cl&p=i&iam=2", tech: ["Python", "FastAPI", "PostgreSQL"], mentors: ["emil-alishov"] },
  { key: "backendJava", whatsappUrl: "https://chat.whatsapp.com/FgNbZCSGoaz7yLsuoCovb2?s=cl&p=i&iam=2", tech: ["Java", "Spring Boot", "REST"], mentors: ["mehemmed-rza-cahangirov"] },
  { key: "frontend", whatsappUrl: "https://chat.whatsapp.com/G7yQLocv8tdE2NPE8u1qb9?s=cl&p=i&iam=2", tech: ["React", "TypeScript", "CSS"], mentors: ["adam-mammadov"] },
  { key: "embedded", whatsappUrl: "https://chat.whatsapp.com/IC5jFkJD9f4KhtiPjdbcjf?s=cl&p=i&iam=2", tech: ["C / C++", "IoT", "RTOS"], mentors: [] },
  { key: "aiml", whatsappUrl: "https://chat.whatsapp.com/LeMIiWeDKIOKYYy21pk7R1?s=cl&p=i&iam=2", tech: ["Python", "PyTorch", "LLMs"], mentors: ["turqan-ciragzade", "elgun-zalzade", "muhammedali-amanzadeh"] },
  // Links not provided yet — rendered as "coming soon" until a real invite URL is added here.
  { key: "mobile", whatsappUrl: null, tech: ["Kotlin", "Swift", "Flutter"], mentors: [] },
  { key: "uxui", whatsappUrl: null, tech: ["Figma", "UX", "UI"], mentors: [] },
];
