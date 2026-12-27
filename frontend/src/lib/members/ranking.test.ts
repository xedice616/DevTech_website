import { describe, expect, it } from "vitest";
import type { LeaderboardEntry, PointLogEntry } from "@/lib/api/types";
import { rank } from "./ranking";

const member = (no: number, totalPoints: number): LeaderboardEntry => ({
  memberId: `m${no}`,
  memberNo: no,
  fullName: `Member ${no}`,
  field: "frontend",
  major: null,
  totalPoints,
  awards: totalPoints ? 1 : 0,
});
const award = (no: number, points: number, field: PointLogEntry["field"]): PointLogEntry => ({
  id: `${no}-${field}`,
  memberId: `m${no}`,
  points,
  reason: null,
  awardedAt: "2026-12-20",
  field,
});

describe("rank", () => {
  it("shares a place between equal points and continues with the next number", () => {
    const { places } = rank([member(1, 30), member(2, 20), member(3, 20), member(4, 10)], [], "all");
    expect(places.map((p) => [p.place, p.members.map((m) => m.memberNo)])).toEqual([
      [1, [1]],
      [2, [2, 3]],
      [3, [4]],
    ]);
  });

  it("gives no place to members without points", () => {
    const { places, waiting } = rank([member(1, 10), member(2, 0), member(3, 0)], [], "all");
    expect(places).toHaveLength(1);
    expect(waiting.map((m) => m.memberNo)).toEqual([2, 3]);
  });

  it("ranks a field by the points earned in it", () => {
    const log = [award(1, 10, "frontend"), award(2, 20, "backendJava"), award(1, 5, "backendJava")];
    const { places, waiting } = rank([member(1, 15), member(2, 20), member(3, 0)], log, "backendJava");
    expect(places.map((p) => [p.points, p.members[0]?.memberNo])).toEqual([
      [20, 2],
      [5, 1],
    ]);
    expect(waiting).toEqual([]);
  });
});
