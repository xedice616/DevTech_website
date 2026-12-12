import type { IconName } from "@/components/ui/Icon";

/**
 * #paths direction cards — each links to a WhatsApp group. This is the single place to manage the links:
 * replace a `whatsappUrl` here to point a card at a different group. `null` renders a non-clickable
 * "coming soon" card (no placeholder link is ever used as a working destination).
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
  icon: IconName;
  whatsappUrl: string | null;
  /** Language-neutral tech tokens shown as chips on the card (proper nouns, identical in AZ/EN). */
  tech: string[];
}

export const DIRECTIONS: Direction[] = [
  { key: "backendPython", icon: "terminal", whatsappUrl: "https://chat.whatsapp.com/DP9KrjywkspB9z9droQlpv?s=cl&p=i&iam=2", tech: ["Python", "FastAPI", "PostgreSQL"] },
  { key: "backendJava", icon: "server", whatsappUrl: "https://chat.whatsapp.com/FgNbZCSGoaz7yLsuoCovb2?s=cl&p=i&iam=2", tech: ["Java", "Spring Boot", "REST"] },
  { key: "frontend", icon: "layout", whatsappUrl: "https://chat.whatsapp.com/G7yQLocv8tdE2NPE8u1qb9?s=cl&p=i&iam=2", tech: ["React", "TypeScript", "CSS"] },
  { key: "embedded", icon: "cpu", whatsappUrl: "https://chat.whatsapp.com/IC5jFkJD9f4KhtiPjdbcjf?s=cl&p=i&iam=2", tech: ["C / C++", "IoT", "RTOS"] },
  { key: "aiml", icon: "sparkles", whatsappUrl: "https://chat.whatsapp.com/LeMIiWeDKIOKYYy21pk7R1?s=cl&p=i&iam=2", tech: ["Python", "PyTorch", "LLMs"] },
  // Links not provided yet — rendered as "coming soon" until a real invite URL is added here.
  { key: "mobile", icon: "smartphone", whatsappUrl: null, tech: ["Kotlin", "Swift", "Flutter"] },
  { key: "uxui", icon: "pen", whatsappUrl: null, tech: ["Figma", "UX", "UI"] },
];
