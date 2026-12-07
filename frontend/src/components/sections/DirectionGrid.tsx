import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { DIRECTIONS } from "@/config/directions";
import { ExternalLink } from "./shared";

/**
 * #paths — selectable direction cards. The whole card is a link that opens the direction's WhatsApp group in a new
 * tab; the group URLs live in `src/config/directions.ts`. A direction without a link yet renders as a non-clickable
 * "coming soon" card. Titles and descriptions are bilingual (messages `paths.directions.<key>`).
 */
export function DirectionGrid() {
  const t = useTranslations("paths");
  return (
    <ul className="directions">
      {DIRECTIONS.map((d) => {
        const title = t(`directions.${d.key}.title`);
        const description = t(`directions.${d.key}.description`);
        const body = (
          <>
            <span className="direction__icon" aria-hidden="true">
              <Icon name={d.icon} className="size-6" />
            </span>
            <h3 className="direction__title">{title}</h3>
            <p className="direction__desc">{description}</p>
            <span className="direction__cta" aria-hidden="true">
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
          <li key={d.key}>
            {d.whatsappUrl ? (
              <ExternalLink href={d.whatsappUrl} label={t("openGroup", { title })} className="direction">
                {body}
              </ExternalLink>
            ) : (
              <div className="direction direction--soon">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
