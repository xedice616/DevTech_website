"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import type { ActivityType, Story } from "@/lib/api/types";
import { isExternalImage } from "@/lib/images";
import { ContactLink, ExternalLink, SectionEmpty } from "./shared";

export type StoryView = Story & {
  dateLabel: string | null;
  day: string | null;
  upcoming: boolean;
};

const TYPE_ORDER: ActivityType[] = ["WORKSHOP", "HACKATHON", "IDEATHON", "EVENT", "COLLABORATION"];

/**
 * The events, upcoming ones first (soonest first), then past ones (latest first). Types become filters once there is
 * more than one. Member stories follow when there are any. Everything about an event, its photos included, opens in a
 * dialog.
 */
export function StoriesExplorer({ stories, pageLocale }: { stories: StoryView[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [filter, setFilter] = useState<ActivityType | "ALL">("ALL");
  const current = stories.find((s) => s.slug === openSlug) ?? null;

  const activities = stories.filter((s) => s.category === "ACTIVITY");
  const members = stories.filter((s) => s.category === "MEMBER_STORY");
  const types = TYPE_ORDER.filter((type) => activities.some((a) => a.activityType === type));
  const shown = activities.filter((a) => filter === "ALL" || a.activityType === filter);
  const upcoming = shown.filter((a) => a.upcoming).sort((a, b) => (a.occurredOn ?? "").localeCompare(b.occurredOn ?? ""));
  const ordered = [...upcoming, ...shown.filter((a) => !a.upcoming)];

  return (
    <>
      {types.length > 1 && (
        <div role="group" aria-label={t("stories.filterLabel")} className="chips mt-8">
          {(["ALL", ...types] as const).map((type) => (
            <button key={type} type="button" className="chip" aria-pressed={filter === type} onClick={() => setFilter(type)}>
              {type === "ALL" ? t("stories.all") : t(`enums.activityType.${type}`)}
            </button>
          ))}
        </div>
      )}

      {ordered.length === 0 ? (
        <SectionEmpty message={t("stories.emptyActivities")} />
      ) : (
        <ol className="events__list">
          {ordered.map((story, i) => (
            <li key={story.slug} className="event">
              <EventCard story={story} pageLocale={pageLocale} lead={i === 0} onOpen={() => setOpenSlug(story.slug)} />
            </li>
          ))}
        </ol>
      )}

      {members.length > 0 && (
        <div className="voices">
          <h3 className="wide text-h2">{t("stories.members")}</h3>
          <ul>
            {members.map((story) => (
              <li key={story.slug} lang={story.locale !== pageLocale ? story.locale : undefined}>
                <h4 className="wide text-h3">{story.title}</h4>
                {story.summary && <p className="mt-3 text-fg-muted">{story.summary}</p>}
                <Person story={story} />
                <ReadMore title={story.title} label={t("stories.readStory")} onOpen={() => setOpenSlug(story.slug)} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.title ?? ""} closeLabel={t("a11y.close")} className="sm:max-w-[60rem]">
        {current && <StoryDetails story={current} pageLocale={pageLocale} onLeave={() => setOpenSlug(null)} />}
      </Dialog>
    </>
  );
}

function ReadMore({ title, label, onOpen }: { title: string; label: string; onOpen: () => void }) {
  return (
    <button type="button" className="link" onClick={onOpen}>
      <span>
        {label}
        <span className="sr-only">: {title}</span>
      </span>
      <Icon name="arrowRight" className="size-4" />
    </button>
  );
}

function EventCard({ story, pageLocale, lead, onOpen }: { story: StoryView; pageLocale: string; lead: boolean; onOpen: () => void }) {
  const t = useTranslations();
  const photos = (story.coverImageUrl ? 1 : 0) + story.galleryImageUrls.length;
  return (
    <article lang={story.locale !== pageLocale ? story.locale : undefined}>
      {story.day && (
        <p className="event__day narrow" aria-hidden="true">
          {story.day}
        </p>
      )}
      {story.coverImageUrl && (
        <div className="event__photo">
          <Image
            src={story.coverImageUrl}
            alt=""
            fill
            unoptimized={isExternalImage(story.coverImageUrl)}
            sizes={lead ? "(min-width: 48rem) 58vw, 100vw" : "(min-width: 48rem) 45vw, 80vw"}
          />
        </div>
      )}
      <div className="event__text">
        <div>
          <p className="event__when">
            {story.upcoming && <span className="lit">{t("stories.upcoming")}</span>}
            {story.dateLabel}
          </p>
          <h3 className="wide text-h3">{story.title}</h3>
        </div>
        <div>
          {story.summary && <p className="text-fg-muted">{story.summary}</p>}
          <ReadMore
            title={story.title}
            label={photos > 1 ? t("stories.readMorePhotos", { count: photos }) : t("stories.readMore")}
            onOpen={onOpen}
          />
        </div>
      </div>
    </article>
  );
}

function Person({ story }: { story: StoryView }) {
  if (!story.subjectName) return null;
  return (
    <p className="mt-5 flex items-center gap-3">
      <Avatar name={story.subjectName} src={story.subjectPhotoUrl} size="sm" />
      <span className="flex flex-col">
        <span className="font-semibold">{story.subjectName}</span>
        {story.subjectRole && <span className="text-sm text-fg-muted">{story.subjectRole}</span>}
      </span>
    </p>
  );
}

function StoryDetails({ story, pageLocale, onLeave }: { story: StoryView; pageLocale: string; onLeave: () => void }) {
  const t = useTranslations();
  const photos = [story.coverImageUrl, ...story.galleryImageUrls].filter((url): url is string => Boolean(url));
  return (
    <div className="flex flex-col gap-6" lang={story.locale !== pageLocale ? story.locale : undefined}>
      {story.category === "ACTIVITY" ? (
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-fg-muted">
          {story.upcoming && <strong className="text-fg">{t("stories.upcoming")}</strong>}
          {story.dateLabel && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" className="size-4" />
              {story.dateLabel}
            </span>
          )}
          {story.location && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="mapPin" className="size-4" />
              {story.location}
            </span>
          )}
        </p>
      ) : (
        <Person story={story} />
      )}

      {story.body && <p className="max-w-(--container-prose) whitespace-pre-line leading-relaxed">{story.body}</p>}

      {photos.length > 0 && (
        <ul className="photos">
          {photos.map((url) => (
            <li key={url}>
              <Image src={url} alt="" fill unoptimized={isExternalImage(url)} sizes="(min-width: 40rem) 30rem, 90vw" />
            </li>
          ))}
        </ul>
      )}

      {story.externalUrl ? (
        <div className="flex flex-col items-start gap-2">
          <ExternalLink href={story.externalUrl} className={buttonClasses()}>
            {t("stories.register")}
            <Icon name="arrowUpRight" className="size-4" />
          </ExternalLink>
          {story.category === "ACTIVITY" && <p className="text-sm text-fg-subtle">{t("stories.registerNote")}</p>}
        </div>
      ) : (
        story.category === "ACTIVITY" && (
          <ContactLink
            subject={t("stories.askSubject", { title: story.title })}
            className="self-start"
            onClick={(event) => {
              // Close the dialog first: it returns focus to its trigger, which would scroll back to the event.
              event.preventDefault();
              onLeave();
              window.setTimeout(() => {
                document.getElementById("contact")?.scrollIntoView();
                history.replaceState(null, "", "#contact");
              }, 60);
            }}
          >
            {t("stories.ask")}
          </ContactLink>
        )
      )}
    </div>
  );
}
