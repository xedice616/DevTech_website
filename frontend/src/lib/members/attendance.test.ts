import { describe, expect, it } from "vitest";
import { buildAttendance } from "./attendance";

const award = (id: string, points: number, reason: string | null, awardedAt = "2026-12-20") => ({ id, points, reason, awardedAt, field: "backendJava" as const });
const certificate = { id: "c1", eventTitle: "Tech MeetUp", eventDate: "2026-12-22", issuedAt: "2026-12-23T10:00:00Z" };

describe("buildAttendance", () => {
  it("lists lessons and events together, newest first", () => {
    const list = buildAttendance([award("a", 10, "Backend Java dərsi")], [certificate]);
    expect(list.map((x) => [x.kind, x.title, x.certificateId])).toEqual([
      ["EVENT", "Tech MeetUp", "c1"],
      ["LESSON", "Backend Java dərsi", null],
    ]);
  });

  it("counts two awards for one lesson once and adds their points", () => {
    const list = buildAttendance([award("a", 10, "Dərs"), award("b", 5, "dərs ")], []);
    expect(list).toHaveLength(1);
    expect(list[0]?.points).toBe(15);
  });

  it("does not treat a correction as attendance", () => {
    expect(buildAttendance([award("a", -5, "Düzəliş")], [])).toEqual([]);
  });

  it("uses the issue date when an event has no date", () => {
    expect(buildAttendance([], [{ ...certificate, eventDate: null }])[0]?.date).toBe("2026-12-23");
  });
});
