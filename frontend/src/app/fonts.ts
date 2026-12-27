import { Archivo, Onest } from "next/font/google";

/*
 * Both families contain every Azerbaijani letter (ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü). next/font downloads the files at build
 * time and serves them from this site, so visitors' browsers never contact Google.
 *
 * Archivo is the display face. Its width axis (62–125%) is the site's one typographic gesture: narrow, normal and wide
 * cuts of a single family instead of a second display font.
 */
export const onest = Onest({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-onest",
});

export const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  axes: ["wdth"],
  variable: "--font-archivo",
});
