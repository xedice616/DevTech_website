"use client";

import { useEffect, useRef } from "react";
import type { LightEngine } from "@/lib/lights/engine";

/**
 * The canvas the lights live on (lib/lights/engine.ts). The engine loads after the page is usable; everything it draws
 * is decoration on top of real text, so the page reads the same without it.
 */
export function LightWorld({ count }: { count: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let engine: LightEngine | undefined;
    let gone = false;
    void (async () => {
      const [{ LightEngine }] = await Promise.all([import("@/lib/lights/engine"), document.fonts?.ready]);
      if (!gone && ref.current) engine = new LightEngine(ref.current, count);
    })();
    return () => {
      gone = true;
      engine?.destroy();
    };
  }, [count]);

  return <canvas ref={ref} className="light-world" aria-hidden="true" />;
}
