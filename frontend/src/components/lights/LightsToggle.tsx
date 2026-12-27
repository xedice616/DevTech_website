"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { isStill, setStill, subscribeStill } from "@/lib/lights/motion";

/** Stops and starts everything that moves by itself. Its label says what pressing it does. */
export function LightsToggle({ className }: { className?: string }) {
  const t = useTranslations("lights");
  const still = useSyncExternalStore(subscribeStill, isStill, () => false);
  return (
    <button type="button" className={cn("lights-toggle", className)} onClick={() => setStill(!still)}>
      <Icon name={still ? "play" : "pause"} className="size-4" />
      {still ? t("play") : t("pause")}
    </button>
  );
}
