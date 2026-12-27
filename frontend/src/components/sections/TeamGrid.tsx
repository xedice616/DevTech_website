"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/Dialog";
import { Portrait } from "@/components/ui/Portrait";
import type { Person } from "@/lib/api/types";
import { biography, PersonLinks, PersonStory } from "./person";

/**
 * Everyone's face, name and role at once, the community's lead first and larger. A person who has written about
 * themselves opens in a dialog from the name.
 */
export function TeamGrid({ people, pageLocale }: { people: Person[]; pageLocale: string }) {
  const t = useTranslations();
  const [story, setStory] = useState<Person | null>(null);
  const ordered = [...people].sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <>
      <ul className="crew">
        {ordered.map((person) => (
          <li key={person.slug} lang={person.locale !== pageLocale ? person.locale : undefined}>
            <Portrait name={person.fullName} src={person.photoUrl} sizes="(min-width: 64rem) 28rem, (min-width: 40rem) 33vw, 90vw" />
            <h3>
              {biography(person) ? (
                <button type="button" aria-haspopup="dialog" onClick={() => setStory(person)}>
                  {person.fullName}
                </button>
              ) : (
                person.fullName
              )}
            </h3>
            <p>{person.roleTitle}</p>
            <PersonLinks person={person} />
          </li>
        ))}
      </ul>
      <Dialog open={story !== null} onClose={() => setStory(null)} title={story?.fullName ?? ""} closeLabel={t("a11y.close")}>
        {story && <PersonStory person={story} pageLocale={pageLocale} />}
      </Dialog>
    </>
  );
}
