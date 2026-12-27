import Image from "next/image";
import { PORTRAIT_FRAMES } from "@/config/portraits";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { initials } from "./Avatar";

/** A square portrait framed on the face (config/portraits.ts), or the person's initials when there is no photo. */
export function Portrait({ name, src, sizes, className }: { name: string; src: string | null; sizes: string; className?: string }) {
  if (!src) {
    return (
      <span className={cn("portrait portrait--initials wide", className)} aria-hidden="true">
        {initials(name)}
      </span>
    );
  }
  const [width, height, left, top] = PORTRAIT_FRAMES[src] ?? [100, 100, 0, 0];
  return (
    <span className={cn("portrait", className)} aria-hidden="true">
      <span style={{ width: `${width}%`, height: `${height}%`, left: `${left}%`, top: `${top}%` }}>
        <Image src={src} alt="" fill sizes={sizes} unoptimized={isExternalImage(src)} className="object-cover" />
      </span>
    </span>
  );
}
