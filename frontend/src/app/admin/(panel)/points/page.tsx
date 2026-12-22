import { adminDb } from "../../_lib/db";
import { PointsManager } from "./PointsManager";

/**
 * /admin/points — award points to members and review the latest awards. Reads with the admin (service) client;
 * the public leaderboard view aggregates the same `point_entries`, so awards appear on the site right away.
 */
export default async function PointsPage() {
  const supabase = await adminDb();
  const [{ data: members }, { data: board }, { data: recentRaw }] = await Promise.all([
    supabase.from("members").select("id, full_name, field, member_no").eq("active", true).order("full_name", { ascending: true }),
    supabase.from("leaderboard").select("member_id, total_points"),
    supabase
      .from("point_entries")
      .select("id, member_id, points, reason, awarded_at")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const totals: Record<string, number> = {};
  for (const b of board ?? []) totals[b.member_id] = b.total_points ?? 0;
  const nameById = new Map((members ?? []).map((m) => [m.id, m.full_name] as const));
  const recent = (recentRaw ?? []).map((r) => ({
    id: r.id,
    points: r.points,
    reason: r.reason,
    awarded_at: r.awarded_at,
    memberName: nameById.get(r.member_id) ?? "—",
  }));

  return (
    <>
      <div className="adm__head">
        <div>
          <h1 className="adm__title">Ballar və reytinq</h1>
          <p className="adm__sub">Dərslərdə fəal iştiraka görə üzvlərə bal ver. Reytinq saytda avtomatik yenilənir.</p>
        </div>
      </div>
      <PointsManager members={members ?? []} totals={totals} recent={recent} />
    </>
  );
}
