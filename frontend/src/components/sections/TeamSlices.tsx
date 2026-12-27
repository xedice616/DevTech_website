"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { Portrait } from "@/components/ui/Portrait";
import type { Person } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { biography, PersonLinks, PersonStory } from "./person";

const words = (person: Person) => person.fullName.trim().split(/\s+/);

/** The first name for a closed slice, with the initial of the surname when two people share it ("Adəm M."). */
function shortName(person: Person, people: Person[]): string {
  const [first = "", ...rest] = words(person);
  const surname = rest.at(-1);
  const shared = people.some((other) => other.slug !== person.slug && words(other)[0] === first);
  return shared && surname ? `${first} ${surname[0]}.` : first;
}

/**
 * Every slice is a real button with the person's name; opening one widens it and shows their role, links and, when they
 * have written one, their story. Stacked rows on a phone.
 */
export function TeamSlices({ people, pageLocale }: { people: Person[]; pageLocale: string }) {
  const t = useTranslations();
  const baseId = useId();
  const ordered = [...people].sort((a, b) => Number(b.featured) - Number(a.featured));
  const [openSlug, setOpenSlug] = useState(ordered[0]?.slug);
  const [story, setStory] = useState<Person | null>(null);

  return (
    <>
      <ul className="slices">
        {ordered.map((person) => {
          const open = person.slug === openSlug;
          const panel = `${baseId}-${person.slug}`;
          return (
            <li key={person.slug} className={cn("slice", open && "is-open")} lang={person.locale !== pageLocale ? person.locale : undefined}>
              <Portrait name={person.fullName} src={person.photoUrl} sizes="(min-width: 48rem) 40rem, 100vw" className="slice__photo" />
              <h3 className="slice__name">
                <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpenSlug(person.slug)}>
                  <span className="slice__full wide">{person.fullName}</span>
                  <span className="slice__first" aria-hidden="true">
                    {shortName(person, ordered)}
                  </span>
                </button>
              </h3>
              <div id={panel} className="slice__info" inert={!open}>
                <p className="slice__role">{person.roleTitle}</p>
                {person.summary && <p className="slice__text">{person.summary}</p>}
                <div className="slice__links">
                  <PersonLinks person={person} />
                  {biography(person) && (
                    <button type="button" className="link" onClick={() => setStory(person)}>
                      <span>
                        {t("people.showMore")}
                        <span className="sr-only">: {person.fullName}</span>
                      </span>
                      <Icon name="arrowRight" className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <Dialog open={story !== null} onClose={() => setStory(null)} title={story?.fullName ?? ""} closeLabel={t("a11y.close")}>
        {story && <PersonStory person={story} pageLocale={pageLocale} />}
      </Dialog>
    </>
  );
}
