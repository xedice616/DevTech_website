import { compareAz } from "@/lib/az-sort";
import type { LeaderboardEntry, MemberField, PointLogEntry } from "@/lib/api/types";

export type RankedMember = LeaderboardEntry & { points: number };

/** Members who share a place because they have the same number of points. */
export interface Place {
  place: number;
  points: number;
  members: RankedMember[];
}

/**
 * Places for one board. "all" ranks everyone by their total; a field ranks the points earned in that field, taken from
 * the log, so one member can appear on several boards. Equal points share a place. A place has to be earned: members
 * without points are returned separately and get no number.
 */
export function rank(entries: LeaderboardEntry[], log: PointLogEntry[], board: "all" | MemberField): { places: Place[]; waiting: RankedMember[] } {
  const earned = new Map<string, number>();
  if (board === "all") for (const e of entries) earned.set(e.memberId, e.totalPoints);
  else for (const l of log) if (l.field === board) earned.set(l.memberId, (earned.get(l.memberId) ?? 0) + l.points);

  const members = entries
    .filter((e) => earned.has(e.memberId))
    .map((e) => ({ ...e, points: earned.get(e.memberId) ?? 0 }))
    .sort((a, b) => b.points - a.points || compareAz(a.fullName, b.fullName));

  const places: Place[] = [];
  for (const member of members) {
    if (member.points <= 0) continue;
    const last = places.at(-1);
    if (last?.points === member.points) last.members.push(member);
    else places.push({ place: places.length + 1, points: member.points, members: [member] });
  }
  return { places, waiting: board === "all" ? members.filter((m) => m.points <= 0) : [] };
}
