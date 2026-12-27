import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import type { Attendance } from "@/lib/members/attendance";
import { AttendanceLine } from "./AttendanceLine";

const ITEMS: Attendance[] = [
  { id: "c1", kind: "EVENT", title: "Tech MeetUp", date: "2026-12-22", field: null, points: 0, certificateId: "c1" },
  { id: "p1", kind: "LESSON", title: "Backend Java dərsi", date: "2026-12-20", field: "backendJava", points: 10, certificateId: null },
];

describe("AttendanceLine", () => {
  it("shows lessons with field and points, and events with their certificate", () => {
    renderIntl(<AttendanceLine items={ITEMS} empty="Boş" />);
    const [event, lesson] = screen.getAllByRole("listitem");
    expect(event).toHaveTextContent("Tədbir");
    expect(within(event!).getByRole("link")).toHaveAttribute("href", "/az/sertifikat/c1");
    expect(lesson).toHaveTextContent("Dərs");
    expect(lesson).toHaveTextContent("Backend Java");
    expect(lesson).toHaveTextContent("+10 bal");
    expect(within(lesson!).queryByRole("link")).toBeNull();
  });

  it("says so when there is nothing yet", () => {
    renderIntl(<AttendanceLine items={[]} empty="Hələ qeyd yoxdur." />);
    expect(screen.getByText("Hələ qeyd yoxdur.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(
      <main>
        <h1>Profil</h1>
        <h2>Dərslər</h2>
        <AttendanceLine items={ITEMS} empty="" />
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
