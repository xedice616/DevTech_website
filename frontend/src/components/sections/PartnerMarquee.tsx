"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Partner } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { ExternalLink } from "./shared";

/**
 * One partner tier shown as a continuously scrolling logo marquee (the row the reference recording uses). The
 * logos glide leftwards; the track holds the tier twice so it loops seamlessly (`translateX(-50%)`). Motion stops
 * when the visitor hovers/focuses the row or presses the pause button. The duplicated copy is decorative
 * (aria-hidden, never a link), so assistive tech reads each partner once. Under reduced motion the CSS disables
 * the animation and the row becomes a plain horizontal scroller (see styles/sections.css).
 */
export function PartnerMarquee({ partners, strategic }: { partners: Partner[]; strategic: boolean }) {
  const t = useTranslations("partners");
  const [paused, setPaused] = useState(false);
  // Keep the pixels-per-second roughly constant whatever the tier's size, so every row reads at the same pace.
  const duration = Math.max(20, partners.length * 7);

  const group = (decorative: boolean) => (
    <ul className="marquee__group" aria-hidden={decorative || undefined}>
      {partners.map((partner) => (
        <li key={partner.slug} className="marquee__item">
          <PartnerLogo partner={partner} strategic={strategic} decorative={decorative} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={cn("marquee", strategic && "marquee--strategic")} data-paused={paused || undefined}>
      <button
        type="button"
        className="marquee__toggle"
        aria-pressed={paused}
        aria-label={paused ? t("play") : t("pause")}
        onClick={() => setPaused((p) => !p)}
      >
        <Icon name={paused ? "play" : "pause"} className="size-4" />
      </button>
      <div className="marquee__viewport">
        <div className="marquee__track" style={{ animationDuration: `${duration}s` }}>
          {group(false)}
          {group(true)}
        </div>
      </div>
    </div>
  );
}

function PartnerLogo({ partner, strategic, decorative }: { partner: Partner; strategic: boolean; decorative: boolean }) {
  const t = useTranslations("partners");
  const pageLocale = useLocale();
  const lang = partner.locale !== pageLocale ? partner.locale : undefined;

  const face = partner.logoUrl ? (
    <span className="marquee__logo">
      <Image
        src={partner.logoUrl}
        alt={decorative ? "" : partner.name}
        fill
        unoptimized={isExternalImage(partner.logoUrl)}
        sizes={strategic ? "240px" : "180px"}
        className="object-contain"
      />
    </span>
  ) : (
    <span className="marquee__wordmark" lang={lang}>
      {partner.name}
    </span>
  );

  // The duplicated copy is purely visual — never an interactive link, so it adds no focus stops or repeat reads.
  if (partner.websiteUrl && !decorative) {
    return (
      <ExternalLink href={partner.websiteUrl} label={t("visit", { name: partner.name })} className="marquee__link">
        {face}
      </ExternalLink>
    );
  }
  return <span className="marquee__link">{face}</span>;
}
