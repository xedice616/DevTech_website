import { describe, expect, it } from "vitest";
import { FOOTER_SECTIONS, HEADER_SECTIONS, isSectionId, SECTION_IDS } from "./sections";

describe("sections config", () => {
  it("keeps the approved order and anchors", () => {
    expect(SECTION_IDS).toEqual(["home", "about", "paths", "projects", "stories", "team", "mentors", "leaderboard", "partners", "faq", "contact"]);
  });

  it("the header shows the four sections visitors look for most", () => {
    expect(HEADER_SECTIONS.map((s) => s.id)).toEqual(["paths", "projects", "stories", "leaderboard"]);
  });

  it("footer lists every section except home and contact", () => {
    expect(FOOTER_SECTIONS.map((s) => s.id)).toEqual(["about", "paths", "projects", "stories", "team", "mentors", "leaderboard", "partners", "faq"]);
  });

  it("recognises section ids", () => {
    expect(isSectionId("faq")).toBe(true);
    expect(isSectionId("admin")).toBe(false);
  });
});
