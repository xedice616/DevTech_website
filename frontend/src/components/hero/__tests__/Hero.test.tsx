import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setStill } from "@/lib/lights/motion";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Hero } from "../Hero";
import { stretchFor } from "../HeroWords";

afterEach(() => {
  vi.useRealTimers();
  document.documentElement.removeAttribute("data-still");
  localStorage.clear();
});

const written = (root: HTMLElement) => root.querySelector("[data-on='true']")?.textContent;

describe("Hero", () => {
  it.each([
    ["az", "Birlikdə öyrən, qur, parla.", "Qeydiyyatdan keç", "İstiqamətlərə bax"],
    ["en", "Together we learn, build and shine.", "Sign up", "See the tracks"],
  ] as const)("says what the community does in the %s headline and leads to sign-up", (locale, title, primary, secondary) => {
    const { container } = renderIntl(<Hero lights />, { locale });
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("region", { name: title })).toBe(container.querySelector("section#home"));
    expect(screen.getByRole("link", { name: primary })).toHaveAttribute("href", `/${locale}/qeydiyyat`);
    expect(screen.getByRole("link", { name: secondary })).toHaveAttribute("href", "#paths");
  });

  it("writes one word after another, and hides the drawing from assistive technology", () => {
    vi.useFakeTimers();
    const { container } = renderIntl(<Hero lights />);
    const lit = container.querySelector<HTMLElement>("[data-lights='words']")!;
    vi.spyOn(lit, "getBoundingClientRect").mockReturnValue({ bottom: 400 } as DOMRect);
    expect(lit).toHaveAttribute("aria-hidden", "true");
    const seen = [written(container)];
    for (let i = 0; i < 3; i++) {
      act(() => void vi.advanceTimersByTime(6500));
      seen.push(written(container));
    }
    expect(seen).toEqual(["ÖYRƏN", "QUR", "PARLA", "ÖYRƏN"]);
  });

  it("stays on its word while the lights are paused", () => {
    vi.useFakeTimers();
    const { container } = renderIntl(<Hero lights />);
    const lit = container.querySelector<HTMLElement>("[data-lights='words']")!;
    vi.spyOn(lit, "getBoundingClientRect").mockReturnValue({ bottom: 400 } as DOMRect);
    act(() => setStill(true));
    act(() => void vi.advanceTimersByTime(30000));
    expect(written(container)).toBe("ÖYRƏN");
  });

  it("does not ask for lights when there are none", () => {
    const { container } = renderIntl(<Hero lights={false} />);
    expect(container.querySelector("[data-lights]")).toBeNull();
    expect(written(container)).toBe("ÖYRƏN");
  });

  it("never states a number of members", () => {
    const { container } = renderIntl(<Hero lights />);
    expect(container.textContent).not.toMatch(/\d/);
  });

  it("sets short words wide and long words narrow", () => {
    expect(["QUR", "BUILD", "LEARN", "ÖYRƏN"].map(stretchFor)).toEqual(["112.5%", "75%", "62.5%", "62.5%"]);
  });

  it("lets visitors stop the moving lights", () => {
    renderIntl(<Hero lights />, { locale: "en" });
    expect(screen.getByRole("button", { name: "Pause the lights" })).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<Hero lights />);
    await expectNoAxeViolations(container);
  });
});
