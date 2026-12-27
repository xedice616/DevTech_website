"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/Dialog";
import { Portrait } from "@/components/ui/Portrait";
import type { Person } from "@/lib/api/types";
import { biography, PersonLinks, PersonStory } from "./person";

/** One row per person. The name opens their story when there is one; their links are always one press away. */
export function SpeakerDirectory({ people, pageLocale }: { people: Person[]; pageLocale: string }) {
  const t = useTranslations();
  const [story, setStory] = useState<Person | null>(null);
  return (
    <>
      <ul className="directory">
        {people.map((person) => (
          <li key={person.slug} className="speaker" lang={person.locale !== pageLocale ? person.locale : undefined}>
            <Portrait name={person.fullName} src={person.photoUrl} sizes="80px" className="speaker__photo" />
            <h3 className="speaker__name wide">
              {biography(person) ? (
                <button type="button" aria-haspopup="dialog" onClick={() => setStory(person)}>
                  {person.fullName}
                </button>
              ) : (
                person.fullName
              )}
            </h3>
            <p className="speaker__role">
              {person.roleTitle}
              {person.organization && <span>{person.organization}</span>}
            </p>
            <div className="speaker__links">
              <PersonLinks person={person} />
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={story !== null} onClose={() => setStory(null)} title={story?.fullName ?? ""} closeLabel={t("a11y.close")}>
        {story && <PersonStory person={story} pageLocale={pageLocale} />}
      </Dialog>
    </>
  );
}
