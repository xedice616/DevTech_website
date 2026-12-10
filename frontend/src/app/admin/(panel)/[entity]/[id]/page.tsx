import { notFound } from "next/navigation";
import { getEntity } from "../../../_lib/config";
import { adminDb } from "../../../_lib/db";
import { EntityForm } from "../EntityForm";

export default async function EntityEditPage({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity: entityKey, id } = await params;
  const entity = getEntity(entityKey);
  if (!entity) notFound();

  const isNew = id === "new";
  let initial: Record<string, unknown> = {};

  if (!isNew) {
    const supabase = await adminDb();
    const { data } = await supabase.from(entity.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = data as Record<string, unknown>;
  }

  return (
    <>
      <div className="adm__head">
        <div>
          <h1 className="adm__title">
            {isNew ? `Yeni ${entity.labelSingularAz.toLocaleLowerCase("az")}` : "Redaktə"}
          </h1>
          <p className="adm__sub">{entity.labelAz}</p>
        </div>
      </div>
      <EntityForm entity={entity} id={isNew ? "" : id} initial={initial} />
    </>
  );
}
