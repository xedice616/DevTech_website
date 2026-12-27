"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { DIRECTIONS, type Direction } from "@/config/directions";
import { cn } from "@/lib/cn";
import { ExternalLink } from "./shared";

/**
 * Each row leads to that direction's WhatsApp group (config/directions.ts); one without a group yet says so and is not
 * a link. Pointing at or focusing a row makes it current. On touch screens, where nothing can be pointed at, the row at
 * the middle of the screen is current instead.
 */
export function PathIndex() {
  const t = useTranslations("paths");
  const [current, setCurrent] = useState<Direction["key"]>(DIRECTIONS[0]?.key ?? "frontend");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!list.current || typeof IntersectionObserver === "undefined" || !window.matchMedia?.("(hover: none)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const row = entries.find((entry) => entry.isIntersecting)?.target as HTMLElement | undefined;
        if (row?.dataset.path) setCurrent(row.dataset.path as Direction["key"]);
      },
      { rootMargin: "-55% 0px -40% 0px" },
    );
    for (const row of list.current.children) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid-12 paths__body">
      <ul ref={list} className="paths__list">
        {DIRECTIONS.map((direction) => {
          const row = (
            <>
              <strong>{t(`directions.${direction.key}.title`)}</strong>
              <span className="path__go">
                {direction.whatsappUrl ? t("join") : t("comingSoon")}
                {direction.whatsappUrl && <Icon name="arrowUpRight" className="size-4.5" />}
              </span>
              <span className="path__more">
                <span>
                  <span className="path__text">{t(`directions.${direction.key}.description`)}</span>
                  <span className="path__tech">{direction.tech.join(", ")}</span>
                </span>
              </span>
            </>
          );
          return (
            <li
              key={direction.key}
              data-path={direction.key}
              className={cn("path", direction.key === current && "is-current")}
              onPointerEnter={(event) => event.pointerType === "mouse" && setCurrent(direction.key)}
              onFocus={() => setCurrent(direction.key)}
            >
              {direction.whatsappUrl ? (
                <ExternalLink href={direction.whatsappUrl} className="path__row">
                  {row}
                </ExternalLink>
              ) : (
                <div className="path__row">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="paths__stage" aria-hidden="true" data-lights="glyph" data-glyph={current} />
    </div>
  );
}
