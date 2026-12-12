import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { DIRECTIONS } from "@/config/directions";
import { cn } from "@/lib/cn";
import { ExternalLink } from "./shared";

/**
 * #paths — "Find your path" as an interactive tech-universe bento grid. Each direction is a dark, glowing tile with
 * its own accent colour, tech chips and a floating icon; the whole tile is a link that opens the direction's WhatsApp
 * group in a new tab (URLs in `src/config/directions.ts` — unchanged). On hover/focus the description and a clear
 * Join button reveal; on touch devices they show by default. The AI/ML tile is the feature cell (always expanded).
 * A direction without a group link yet renders as a muted, non-clickable "coming soon" tile. Bilingual via
 * `paths.directions.<key>`; tech chips are language-neutral proper nouns.
 */
export function DirectionGrid() {
  const t = useTranslations("paths");
  return (
    <ul className="directions">
      {DIRECTIONS.map((d) => {
        const title = t(`directions.${d.key}.title`);
        const description = t(`directions.${d.key}.description`);
        const inner = (
          <>
            <span className="direction__glow" aria-hidden="true" />
            <span className="direction__grid-lines" aria-hidden="true" />
            <span className="direction__icon" aria-hidden="true">
              <Icon name={d.icon} className="size-6" />
            </span>
            <div className="direction__body">
              <h3 className="direction__title">{title}</h3>
              <p className="direction__desc">{description}</p>
              <ul className="direction__tags" aria-hidden="true">
                {d.tech.map((tech) => (
                  <li key={tech} className="direction__tag">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
            <span className={cn("direction__cta", !d.whatsappUrl && "direction__cta--soon")} aria-hidden="true">
              {d.whatsappUrl ? (
                <>
                  {t("join")}
                  <Icon name="arrowUpRight" className="size-4" />
                </>
              ) : (
                t("comingSoon")
              )}
            </span>
          </>
        );
        return (
          // The firefly guide (MascotGuide) reacts to these: it changes expression and turns toward the hovered
          // tile (data-mascot-react), the hero tile adds an occasional "find your passion" line (data-mascot-say),
          // and selecting a path plays a cheerful celebration with a "journey starts here" line
          // (data-mascot-celebrate carries the line key). Coming-soon tiles only draw a curious glance.
          <li
            key={d.key}
            className="direction-cell"
            data-key={d.key}
            data-mascot-react={d.whatsappUrl ? "excited" : "curious"}
            data-mascot-celebrate={d.whatsappUrl ? "pathStart" : undefined}
            data-mascot-say={d.key === "aiml" ? "pathPassion" : undefined}
          >
            {d.whatsappUrl ? (
              <ExternalLink href={d.whatsappUrl} label={t("openGroup", { title })} className="direction">
                {inner}
              </ExternalLink>
            ) : (
              <div className="direction direction--soon">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
