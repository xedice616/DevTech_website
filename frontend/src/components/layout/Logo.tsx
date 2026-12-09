import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * The official DevTech logo lockup (frontend/public/brand/devtech-logo.png): the "D" mark + "DevTech"
 * wordmark, used unmodified. The artwork is composited on the dark brand surface colour (forest-950),
 * so it belongs on dark brand surfaces (header, hero, footer) and is shown as a flat rectangle — never
 * circle-cropped. The file itself is never edited, recoloured or redrawn (ARCHITECTURE §15).
 */
const LOGO_WIDTH = 1472;
const LOGO_HEIGHT = 334;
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
      src="/brand/devtech-logo.png"
      alt={alt}
      width={width}
      height={size}
      priority={priority}
      sizes={`${width}px`}
      className={cn("w-auto", className)}
    />
  );
}
