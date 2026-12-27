import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { PathIndex } from "./PathIndex";
import { accentRich } from "./shared";

/** #paths: the seven directions as one large index; the lights draw the symbol of the one you are looking at. */
export function PathsSection() {
  const t = useTranslations("paths");
  return (
    <Section id="paths" surface="dusk" className="paths">
      <div className="grid-12">
        <h2 id="paths-heading" className="paths__title wide text-h1">
          {t.rich("title", { accent: accentRich })}
        </h2>
        <p className="paths__intro lead">{t("intro")}</p>
      </div>
      <PathIndex />
    </Section>
  );
}
