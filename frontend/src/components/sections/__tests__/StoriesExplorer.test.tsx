import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { StoriesExplorer, type StoryView } from "../StoriesExplorer";

const event = (n: number, extra: Partial<StoryView> = {}): StoryView => ({
  slug: `event-${n}`,
  locale: "az",
  category: "ACTIVITY",
  title: `Tədbir ${n}`,
  summary: `Qısa təsvir ${n}`,
  body: `Tam mətn ${n}`,
  occurredOn: `2026-11-${String(30 - n).padStart(2, "0")}`,
  coverImageUrl: "/images/stories/techtribe-2026.jpg",
  galleryImageUrls: ["/images/stories/infoday-2026.jpg"],
  externalUrl: null,
  activityType: "EVENT",
  location: null,
  subjectName: null,
  subjectRole: null,
  subjectPhotoUrl: null,
  dateLabel: `${30 - n} noyabr 2026`,
  date: { day: String(30 - n), month: "noy", year: "2026" },
  upcoming: false,
  ...extra,
});

const events = (count: number) => Array.from({ length: count }, (_, i) => event(i + 1));

describe("StoriesExplorer", () => {
  it("keeps an event to its date and name until it is opened", async () => {
    renderIntl(<StoriesExplorer stories={events(1)} pageLocale="az" />);
    const row = screen.getByRole("listitem");
    expect(within(row).getByRole("heading", { level: 3, name: "Tədbir 1" })).toBeInTheDocument();
    expect(within(row).getByText("29 noyabr 2026")).toBeInTheDocument();
    expect(screen.queryByText("Qısa təsvir 1")).toBeNull();
    expect(screen.queryByText("Tam mətn 1")).toBeNull();

    await userEvent.click(within(row).getByRole("button", { name: "Ətraflı bax: Tədbir 1" }));
    const dialog = screen.getByRole("dialog", { name: "Tədbir 1" });
    expect(within(dialog).getByText("Qısa təsvir 1")).toBeInTheDocument();
    expect(within(dialog).getByText("Tam mətn 1")).toBeInTheDocument();
    expect(dialog.querySelectorAll("img")).toHaveLength(2);
  });

  it("shows five events and opens the rest on request", async () => {
    renderIntl(<StoriesExplorer stories={events(12)} pageLocale="az" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    const more = screen.getByRole("button", { name: "Hamısını göstər (12)" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more);
    expect(screen.getAllByRole("listitem")).toHaveLength(12);
    await userEvent.click(screen.getByRole("button", { name: "Daha az göstər" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("has nothing to expand when everything already fits", () => {
    renderIntl(<StoriesExplorer stories={events(5)} pageLocale="az" />);
    expect(screen.queryByRole("button", { name: /Hamısını göstər/ })).toBeNull();
  });

  it("puts upcoming events first, soonest first, so they are never hidden behind the button", () => {
    const soon = event(20, { title: "Yaxın", occurredOn: "2027-01-10", upcoming: true });
    const later = event(21, { title: "Uzaq", occurredOn: "2027-03-01", upcoming: true });
    renderIntl(<StoriesExplorer stories={[later, ...events(6), soon]} pageLocale="az" />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Yaxın", "Uzaq", "Tədbir 1", "Tədbir 2", "Tədbir 3"]);
    expect(screen.getAllByText("Qarşıdakı")).toHaveLength(2);
  });

  it("names the place in the list only while the event is still ahead", () => {
    const past = event(1, { location: "Köhnə zal" });
    const next = event(2, { location: "Yeni zal", upcoming: true, occurredOn: "2027-01-10" });
    renderIntl(<StoriesExplorer stories={[past, next]} pageLocale="az" />);
    expect(screen.getByText("Yeni zal")).toBeInTheDocument();
    expect(screen.queryByText("Köhnə zal")).toBeNull();
  });

  it("does not repeat a summary that opens the full text", async () => {
    renderIntl(<StoriesExplorer stories={[event(1, { summary: "Giriş.", body: "Giriş. Davamı." })]} pageLocale="az" />);
    await userEvent.click(screen.getByRole("button", { name: /Ətraflı bax/ }));
    expect(screen.queryByText("Giriş.")).toBeNull();
    expect(screen.getByText("Giriş. Davamı.")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<StoriesExplorer stories={events(7)} pageLocale="az" />);
    await expectNoAxeViolations(container);
  });
});
