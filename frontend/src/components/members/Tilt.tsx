"use client";

import type { PointerEvent, ReactNode } from "react";
import { isStill } from "@/lib/lights/motion";

/** Leans its content towards the mouse and moves a highlight with it (`--rx`, `--ry`, `--gx`, `--gy`). */
export function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || isStill()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const { style } = event.currentTarget;
    style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
    style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
    style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  }
  function rest(event: PointerEvent<HTMLDivElement>) {
    for (const name of ["--rx", "--ry", "--gx", "--gy"]) event.currentTarget.style.removeProperty(name);
  }
  return (
    <div className={className} onPointerMove={move} onPointerLeave={rest}>
      {children}
    </div>
  );
}
