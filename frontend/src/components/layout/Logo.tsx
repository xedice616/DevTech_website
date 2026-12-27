import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * The official DevTech logo lockup (frontend/public/brand/devtech-logo-blue.png): the "D" mark + "DevTech"
 * wordmark (white + blue), used unmodified. The artwork is composited on the dark brand surface colour
 * (deep black, #05080f), so it belongs on dark brand surfaces (header, hero, footer) and is shown as a
 * flat rectangle — never circle-cropped. The file itself is never recoloured or redrawn; `.logo` (shell.css) only
 * hides the box edge against the header by blending.
 */
const LOGO_WIDTH = 999;
const LOGO_HEIGHT = 263;
const LOGO_RATIO = LOGO_WIDTH / LOGO_HEIGHT;

export function Logo({ size = 40, alt, priority = false, className }: {
  /** Rendered logo height in px; width follows the lockup's aspect ratio. */
  size?: number;
  /** Empty string when the logo sits inside a link that already has an accessible name. */
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const width = Math.round(size * LOGO_RATIO);
  return (
    <Image
      src="/brand/devtech-logo-blue.png"
      alt={alt}
      width={width}
      height={size}
      priority={priority}
      sizes={`${width}px`}
      className={cn("logo w-auto", className)}
    />
  );
}
