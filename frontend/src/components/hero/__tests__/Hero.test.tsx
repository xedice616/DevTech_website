import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Hero } from "../Hero";

// The hero is a static, light editorial composition: no WebGL scene, no scroll JS. These tests cover its
// server-rendered markup — the headline, CTAs, the habitat orb with the firefly, and the scroll cue.

describe("Hero", () => {
  it.each([
    ["az", "Texnologiyada öz yolunu birlikdə qur.", "Yolunu tap", "Bizə qoşul"],
    ["en", "Build your path in tech, together.", "Find your path", "Join us"],
  ] as const)("renders the %s hero with one h1, named by the full sentence", (locale, title, primary, secondary) => {
    const { container } = renderIntl(<Hero />, { locale });
    const section = container.querySelector("section#home");
    expect(section).toHaveAttribute("aria-labelledby", "home-heading");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: title })).toBe(section);
    expect(screen.getByRole("link", { name: primary })).toHaveAttribute("href", "#paths");
    expect(screen.getByRole("link", { name: secondary })).toHaveAttribute("href", "#contact");
  });

  it("keeps decorative layers away from assistive technology", () => {
    const { container } = renderIntl(<Hero />, { locale: "en" });
    expect(container.querySelector(".hero__title > [aria-hidden='true']")).toBeInTheDocument();
    expect(container.querySelector(".hero-title__accent")).toHaveTextContent("together");
    // The habitat orb, note, entrance bloom and ghost wordmark are purely decorative.
    expect(container.querySelector(".hero__orb")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".hero__note")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".hero__bloom")).toHaveAttribute("aria-hidden", "true");
    const ghost = container.querySelector(".hero__ghost");
    expect(ghost).toHaveAttribute("aria-hidden", "true");
    expect(ghost).toHaveTextContent("DEVTECH");
    expect(container.querySelector("[data-mascot-anchor='home'] .firefly")).toHaveAttribute("aria-hidden", "true");
  });

  it("offers a scroll cue to #about with a descriptive name", () => {
    renderIntl(<Hero />, { locale: "en" });
    expect(screen.getByRole("link", { name: /Go to the next section: About/ })).toHaveAttribute("href", "#about");
  });

  it("server-renders the firefly at its home anchor", () => {
    const { container } = renderIntl(<Hero />);
    // The firefly is server-rendered at its anchor, so the hero has its character even without the global guide.
    expect(container.querySelector("[data-mascot-anchor='home'] .firefly")).toBeInTheDocument();
  });

  it("marks the CTAs for mascot reactions", () => {
    renderIntl(<Hero />, { locale: "en" });
    const primary = screen.getByRole("link", { name: "Find your path" });
    expect(primary).toHaveAttribute("data-mascot-react", "excited");
    expect(primary).toHaveAttribute("data-mascot-celebrate");
    expect(screen.getByRole("link", { name: "Join us" })).toHaveAttribute("data-mascot-say", "contactCta");
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<Hero />);
    await expectNoAxeViolations(container);
  });
});
