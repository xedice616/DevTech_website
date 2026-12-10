import Link from "next/link";
import { notFound } from "next/navigation";
import { getEntity, listColumns, rowTitle } from "../../_lib/config";
import { adminDb } from "../../_lib/db";
import { RowActions } from "./RowActions";

export default async function EntityListPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: entityKey } = await params;
  const entity = getEntity(entityKey);
  if (!entity) notFound();

  const supabase = await adminDb();
  const { data, error } = await supabase
    .from(entity.table)
    .select(listColumns(entity))
    .order("sort_order", { ascending: true });

  const rows = (data ?? []) as unknown as Record<string, unknown>[];

  return (
    <>
      <div className="adm__head">
        <div>
          <h1 className="adm__title">{entity.labelAz}</h1>
          <p className="adm__sub">{entity.descAz}</p>
        </div>
        <Link href={`/admin/${entity.key}/new`} className="adm__btn adm__btn--primary">
          + Yeni {entity.labelSingularAz.toLocaleLowerCase("az")}
        </Link>
      </div>

      {error ? (
        <div className="adm__error">Məlumat yüklənmədi: {error.message}</div>
      ) : rows.length === 0 ? (
        <div className="adm__empty">Hələ element yoxdur. Yuxarıdakı düymə ilə birincini əlavə et.</div>
      ) : (
        <table className="adm__table">
          <thead>
            <tr>
              <th>Başlıq</th>
              <th>Slug</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Əməliyyatlar</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const id = String(row.id);
              const title = rowTitle(entity, row);
              const published = Boolean(row.published);
              return (
                <tr key={id}>
                  <td>{title || <em style={{ color: "var(--adm-muted)" }}>(başlıqsız)</em>}</td>
                  <td style={{ color: "var(--adm-muted)" }}>{String(row.slug ?? "")}</td>
                  <td>
                    <span className={`adm__pill ${published ? "adm__pill--on" : "adm__pill--off"}`}>
                      {published ? "Dərc edilib" : "Gizli"}
                    </span>
                  </td>
                  <td>
                    <RowActions entityKey={entity.key} id={id} title={title} published={published} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
