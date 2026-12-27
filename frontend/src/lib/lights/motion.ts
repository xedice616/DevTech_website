/**
 * One switch for everything on the site that moves by itself (the lights in the hero, short transitions). Off when the visitor asks for reduced
 * motion or presses "Pause the lights" (WCAG 2.2.2); the choice is remembered on this device. CSS reads the
 * `data-still` attribute on <html>, scripts read `isStill()`.
 */

const KEY = "devtech-still";
const EVENT = "devtech:still";

/** Inlined in <head>-time by the locale layout, before the first paint. */
export const MOTION_BOOT_SCRIPT = `(function(d){d.classList.add('js');try{if(localStorage.getItem('${KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)d.setAttribute('data-still','')}catch(e){}})(document.documentElement)`;

export function isStill(): boolean {
  return typeof document !== "undefined" && document.documentElement.hasAttribute("data-still");
}

export function setStill(still: boolean) {
  document.documentElement.toggleAttribute("data-still", still);
  try {
    localStorage.setItem(KEY, still ? "1" : "0");
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeStill(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
