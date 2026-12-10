import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderIntl } from "@/test/render";
import { HeroIntro } from "../HeroIntro";

// The cinematic entrance is a session-gated, reduced-motion-aware splash. These tests cover the gate and the
// skip control rather than the CSS animation (jsdom has no layout/animation engine).

function setReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduced : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("HeroIntro", () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.removeAttribute("data-intro-seen");
    setReducedMotion(false);
  });
  afterEach(() => {
    document.documentElement.removeAttribute("data-intro-seen");
  });

  it("plays the dark preloader on the first visit of a session, decorative visuals hidden from AT", () => {
    const { container } = renderIntl(<HeroIntro />, { locale: "en" });
    const overlay = container.querySelector(".hero-intro");
    expect(overlay).toBeInTheDocument();
    // The animated firefly + wordmark are decorative; only the Skip control is exposed to assistive tech.
    expect(container.querySelector(".hero-intro__stage")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
    // Visiting records the gate so it will not replay this session.
    expect(sessionStorage.getItem("devtech-intro-seen")).toBe("1");
  });

  it("can be skipped, removing the overlay", () => {
    const { container } = renderIntl(<HeroIntro />, { locale: "en" });
    expect(container.querySelector(".hero-intro")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(container.querySelector(".hero-intro")).not.toBeInTheDocument();
  });

  it("does not replay when already seen this session", () => {
    sessionStorage.setItem("devtech-intro-seen", "1");
    const { container } = renderIntl(<HeroIntro />, { locale: "en" });
    expect(container.querySelector(".hero-intro")).not.toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-intro-seen");
  });

  it("is skipped entirely under reduced motion", () => {
    setReducedMotion(true);
    const { container } = renderIntl(<HeroIntro />, { locale: "en" });
    expect(container.querySelector(".hero-intro")).not.toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-intro-seen");
  });
});
