import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { WHATSAPP_CHANNEL } from "@/config/social";
import type { ApiResult, Story } from "@/lib/api/types";
import { dateParts, formatDate, isUpcoming, todayIso } from "@/lib/format";
import { accentRich, ExternalLink, SectionUnavailable } from "./shared";
import { StoriesExplorer, type StoryView } from "./StoriesExplorer";

/** The hall at the community day, November 2026: a real photo, printed in the section's blue. */
const HALL = "/images/stories/techtribe-2026.jpg";

/** Sample records created while the site was being built ("[Placeholder] …") are never shown to visitors. */
const isSample = (story: Story) => /^\[placeholder\]/i.test(story.subjectName ?? story.title);

/**
 * #stories: the blue hour, when the lights come together in one hall. Each event is one short line, so the section stays
 * small however many there are; the story and the photos open in a dialog. Then the two things a visitor can do: follow
 * the channel, or claim a certificate with the event's code. Dates and "upcoming" are computed on the server, so the
 * browser never disagrees with the HTML.
 */
export function StoriesSection({ result }: { result: ApiResult<Story[]> }) {
  const t = useTranslations("stories");
  const locale = useLocale();
  const today = todayIso();

  const views: StoryView[] = result.ok
    ? result.data
        .filter((story) => !isSample(story))
        .map((story) => ({
          ...story,
          dateLabel: formatDate(story.occurredOn, locale),
          date: dateParts(story.occurredOn, locale),
          upcoming: story.category === "ACTIVITY" && isUpcoming(story.occurredOn, today),
        }))
    : [];

  return (
    <Section
      id="stories"
      surface="hour"
      className="events"
      bleed={
        <div className="hall" data-lights="hall" aria-hidden="true">
          <Image src={HALL} alt="" fill sizes="100vw" />
        </div>
      }
    >
      <h2 id="stories-heading" className="events__title wide">
        {t.rich("title", { accent: accentRich })}
      </h2>
      {result.ok ? <StoriesExplorer stories={views} pageLocale={locale} /> : <SectionUnavailable />}
      <div className="events__next">
        <div>
          <p>{views.some((story) => story.upcoming) ? t("nextAnnounced") : t("nextNone")}</p>
          <ExternalLink href={WHATSAPP_CHANNEL} className="link">
            {t("followChannel")}
            <Icon name="arrowUpRight" className="size-4" />
          </ExternalLink>
        </div>
        <div>
          <p>{t("certificateNote")}</p>
          <a href={`/${locale}/profil#sertifikat`} className="link">
            {t("certificateCta")}
            <Icon name="arrowRight" className="size-4" />
          </a>
        </div>
      </div>
    </Section>
  );
}
