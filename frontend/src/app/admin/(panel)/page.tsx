import Link from "next/link";
import { ENTITIES } from "../_lib/config";
import { adminDb } from "../_lib/db";

export default async function DashboardPage() {
  const supabase = await adminDb();
  // Per-type counts for the dashboard cards.
  const counts = await Promise.all(
    ENTITIES.map(async (e) => {
      const { count } = await supabase.from(e.table).select("*", { count: "exact", head: true });
      return [e.key, count ?? 0] as const;
    }),
  );
  const countMap = Object.fromEntries(counts);

  return (
    <>
      <div className="adm__head">
        <div>
          <h1 className="adm__title">İdarə paneli</h1>
          <p className="adm__sub">Saytın bütün məzmununu buradan idarə et.</p>
        </div>
      </div>
      <div className="adm__cards">
        {ENTITIES.map((e) => (
          <Link key={e.key} href={`/admin/${e.key}`} className="adm__card">
            <h3>{e.labelAz}</h3>
            <p>{e.descAz}</p>
            <p style={{ marginTop: 10, color: "var(--adm-accent)", fontWeight: 700 }}>{countMap[e.key]} element</p>
          </Link>
        ))}
      </div>
    </>
  );
}
