"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

export type LumiLine = "home" | "paths" | "stories" | "leaderboard" | "faq" | "notFound";

/**
 * Lumi, the DevTech firefly (public/mascot/lumi.png; vector master in docs/brand). Lumi only ever stands in a spot a
 * layout keeps free, never on top of content. With `lines`, Lumi is a button: each press says the next line. Without
 * them it is a decorative picture.
 */
export function Lumi({ lines = [], sizes, priority, className }: {
  lines?: readonly LumiLine[];
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const t = useTranslations("mascot");
  const [said, setSaid] = useState(-1);
  const line = lines[said];
  const art = <Image src="/mascot/lumi.png" alt="" width={720} height={720} sizes={sizes} priority={priority} className="lumi__art" />;

  if (lines.length === 0) {
    return (
      <span className={cn("lumi", className)} aria-hidden="true">
        {art}
      </span>
    );
  }
  return (
    <div className={cn("lumi", className)}>
      <button type="button" className="lumi__button" aria-label={t("speak")} onClick={() => setSaid((i) => (i + 1 >= lines.length ? -1 : i + 1))}>
        {art}
      </button>
      <div role="status">
        {line && (
          <p key={line} className="lumi__bubble">
            {t(`say.${line}`)}
          </p>
        )}
      </div>
    </div>
  );
}
