import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DIRECTIONS } from "@/config/directions";
import type { LeaderboardEntry, Person, PointLogEntry, Project } from "@/lib/api/types";
import { expectNoAxeViolations } from "@/test/axe";
import { renderIntl } from "@/test/render";
import { AboutSection } from "../AboutSection";
import { Leaderboard } from "../Leaderboard";
import { PathsSection } from "../PathsSection";
import { ProjectsSection } from "../ProjectsSection";
import { TeamSection } from "../TeamSection";

const person = (slug: string, fullName: string, extra: Partial<Person> = {}): Person => ({
  slug,
  locale: "az",
  category: "TEAM",
  fullName,
  roleTitle: `${fullName} rolu`,
  organization: null,
  summary: null,
  bio: null,
  photoUrl: null,
  linkedinUrl: null,
  githubUrl: null,
  instagramUrl: null,
  websiteUrl: null,
  featured: false,
  ...extra,
});

const project = (n: number, extra: Partial<Project> = {}): Project => ({
  slug: `project-${n}`,
  locale: "az",
  title: `Layihə ${n}`,
  summary: null,
  problem: `Problem ${n}`,
  solution: `Həll ${n}`,
  description: null,
  status: "IN_DEVELOPMENT",
  techStack: ["GPS", "IoT"],
  coverImageUrl: null,
  repoUrl: null,
  liveUrl: null,
  year: 2026,
  ...extra,
});

describe("AboutSection", () => {
  it.each(["az", "en"] as const)("shows a photo and leads to the full text (%s)", (locale) => {
    renderIntl(<AboutSection />, { locale });
    expect(screen.getByRole("img")).toHaveAccessibleName();
    expect(screen.getByRole("link", { name: locale === "az" ? "DevTech haqqında ətraflı" : "More about DevTech" })).toHaveAttribute("href", `/${locale}/haqqimizda`);
  });
});

describe("PathsSection", () => {
  const team = { ok: true as const, data: [person("emil-alishov", "Emil Alışov")] };

  it("lists every direction; only those with a WhatsApp group are links", () => {
    renderIntl(<PathsSection team={team} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(DIRECTIONS.length);
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(DIRECTIONS.flatMap((d) => d.whatsappUrl ?? []));
    expect(screen.getAllByText("Tezliklə")).toHaveLength(DIRECTIONS.length - links.length);
  });

  it("names a mentor only while they are in the team list", () => {
    const { unmount } = renderIntl(<PathsSection team={team} />);
    expect(screen.getByText("Mentor: Emil Alışov")).toBeInTheDocument();
    expect(screen.getAllByText(/^Mentor:/)).toHaveLength(1);
    unmount();
    renderIntl(<PathsSection team={{ ok: false }} />);
    expect(screen.queryByText(/^Mentor:/)).toBeNull();
  });
});

describe("ProjectsSection", () => {
  it("shows one project at a time and changes it by click or arrow key", async () => {
    const user = userEvent.setup();
    renderIntl(<ProjectsSection result={{ ok: true, data: [project(1), project(2, { repoUrl: "https://example.com/repo" })] }} />);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Problem 1");
    expect(within(screen.getByRole("tabpanel")).queryByRole("link")).toBeNull();
    await user.click(screen.getByRole("tab", { name: "Layihə 1" }));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Layihə 2" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Həll 2");
    expect(within(screen.getByRole("tabpanel")).getByRole("link")).toHaveAttribute("href", "https://example.com/repo");
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<ProjectsSection result={{ ok: true, data: [project(1), project(2)] }} />);
    await expectNoAxeViolations(container);
  });
});

describe("TeamSection", () => {
  it("opens the lead first, one person at a time, and their story in a dialog", async () => {
    const user = userEvent.setup();
    const people = [person("a", "Birinci Üzv", { bio: "Uzun mətn" }), person("b", "Rəhbər Şəxs", { featured: true })];
    const { container } = renderIntl(<TeamSection result={{ ok: true, data: people }} />);
    expect(screen.getByRole("button", { expanded: true })).toHaveAccessibleName("Rəhbər Şəxs");
    await user.click(screen.getByRole("button", { name: "Birinci Üzv" }));
    expect(screen.getByRole("button", { name: "Birinci Üzv" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Rəhbər Şəxs" })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: /Davamını oxu/ }));
    expect(screen.getByRole("dialog", { name: "Birinci Üzv" })).toHaveTextContent("Uzun mətn");
    await expectNoAxeViolations(container);
  });

  it("adds the surname's initial to a first name that two people share", () => {
    const people = [person("a", "Adəm Həsənov"), person("b", "Adəm Məmmədov"), person("c", "Emil Alışov")];
    renderIntl(<TeamSection result={{ ok: true, data: people }} />);
    for (const short of ["Adəm H.", "Adəm M.", "Emil"]) expect(screen.getByText(short)).toBeInTheDocument();
  });
});

describe("Leaderboard", () => {
  it("offers a field only when somebody has earned points in it", () => {
    const entries: LeaderboardEntry[] = [
      { memberId: "m1", memberNo: 1001, fullName: "Aysel Quliyeva", field: "frontend", major: null, totalPoints: 10, awards: 1 },
      { memberId: "m2", memberNo: 1002, fullName: "Kamran Əliyev", field: "aiml", major: null, totalPoints: 0, awards: 0 },
    ];
    const log: PointLogEntry[] = [{ id: "p1", memberId: "m1", points: 10, reason: null, awardedAt: "2026-12-20", field: "frontend" }];
    renderIntl(<Leaderboard entries={entries} log={log} locale="az" />);
    const chips = within(screen.getByRole("group", { name: "Sahə" })).getAllByRole("button");
    expect(chips.map((chip) => chip.textContent)).toEqual(["Hamısı 2", "Frontend 1"]);
  });
});
