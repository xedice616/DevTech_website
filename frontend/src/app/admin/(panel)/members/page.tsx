import { adminDb } from "../../_lib/db";
import { MembersManager } from "./MembersManager";

/** /admin/members — add students, fix names / fields / majors, and activate or deactivate members. */
export default async function MembersPage() {
  const supabase = await adminDb();
  const { data: members } = await supabase
    .from("members")
    .select("id, full_name, field, major, active, member_no")
    .order("member_no", { ascending: true });

  return (
    <>
      <div className="adm__head">
        <div>
          <h1 className="adm__title">Üzvlər</h1>
          <p className="adm__sub">Tələbələri əlavə et, adları / sahələri / ixtisası düzəlt, deaktiv et. Reytinq avtomatik yenilənir.</p>
        </div>
      </div>
      <MembersManager members={members ?? []} />
    </>
  );
}
