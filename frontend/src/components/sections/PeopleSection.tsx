import { useLocale, useTranslations } from "next-intl";
import { Section, type SectionSurface } from "@/components/ui/Section";
import type { StickerName } from "@/components/stickers/Sticker";
import type { ApiResult, Person } from "@/lib/api/types";
import { TEAM_RESERVED_SLOTS } from "@/lib/content";
import { PeopleGrid } from "./PeopleGrid";
import { ContactLink, SectionEmpty, SectionUnavailable } from "./shared";

type Variant = "team" | "mentors";

/**
 * #team and #mentors (UX-WIREFRAMES §6). The Section wrapper (server) frames the list; the interactive cards, the
 * featured chair card and the detail modal live in <PeopleGrid> (client). The team section reserves placeholder
 * "coming soon" cards for members not yet announced.
 */
export function PeopleSection({
  variant,
  result,
  index,
  surface,
  sticker,
}: {
  variant: Variant;
  result: ApiResult<Person[]>;
  index: number;
  surface: SectionSurface;
  sticker: StickerName;
}) {
  const t = useTranslations(variant);
  const pageLocale = useLocale();
  return (
    <Section
      id={variant}
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      surface={surface}
      index={index}
      sticker={sticker}
      action={
        variant === "mentors" ? (
          <ContactLink subject={t("subject")} mascotSay="mentorCta">
            {t("cta")}
          </ContactLink>
        ) : undefined
      }
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 && variant === "mentors" ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <PeopleGrid
          people={result.ok ? result.data : []}
          variant={variant}
          pageLocale={pageLocale}
          reserved={variant === "team" ? TEAM_RESERVED_SLOTS : 0}
        />
      )}
    </Section>
  );
}
