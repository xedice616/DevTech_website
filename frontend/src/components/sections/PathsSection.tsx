import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { accentRich } from "./shared";
import { DirectionGrid } from "./DirectionGrid";

/** #paths — Find Your Path: selectable direction cards that open each direction's WhatsApp group. */
export function PathsSection({ index }: { index: number }) {
  const t = useTranslations("paths");
  return (
    <Section
      id="paths"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      intro={t("intro")}
      surface="subtle"
      index={index}
      sticker="arrow"
    >
      <DirectionGrid />
    </Section>
  );
}
