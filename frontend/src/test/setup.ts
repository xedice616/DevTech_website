import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  // The hero's cinematic intro gates itself on a sessionStorage flag; clear it so each test starts fresh.
  try {
    sessionStorage.clear();
  } catch {}
});

// jsdom has no media-query engine. Client effects (the hero tilt, the intro gate, the mascot) read matchMedia;
// default everything to "no match" so they take the calm/no-op branch. Individual tests can override this.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

// jsdom has no layout engine: polyfill the <dialog> modal API with its observable behaviour.
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}

// jsdom has no canvas backend; the mascot's decorative glow-trail calls getContext("2d"). Return null quietly so
// the trail no-ops in tests instead of logging "Not implemented" for every render.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];
}

// next/image needs the Next.js runtime; a plain <img> is enough for DOM and a11y assertions.
vi.mock("next/image", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ src, alt, width, height, className }: { src: string; alt: string; width?: number; height?: number; className?: string }) =>
      createElement("img", { src, alt, width, height, className }),
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => (globalThis as { __pathname?: string }).__pathname ?? "/az",
}));
