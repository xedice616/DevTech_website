"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteRow, setPublished } from "../../_lib/actions";

export function RowActions({
  entityKey,
  id,
  title,
  published,
}: {
  entityKey: string;
  id: string;
  title: string;
  published: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function togglePublish() {
    startTransition(async () => {
      await setPublished(entityKey, id, !published);
      router.refresh();
    });
  }
  function remove() {
    if (!window.confirm(`"${title}" silinsin? Bu geri qaytarıla bilməz.`)) return;
    startTransition(async () => {
      await deleteRow(entityKey, id);
      router.refresh();
    });
  }

  return (
    <div className="adm__rowactions">
      <button type="button" className="adm__btn adm__btn--sm" onClick={togglePublish} disabled={pending}>
        {published ? "Gizlət" : "Dərc et"}
      </button>
      <Link href={`/admin/${entityKey}/${id}`} className="adm__btn adm__btn--sm">
        Redaktə
      </Link>
      <button type="button" className="adm__btn adm__btn--sm adm__btn--danger" onClick={remove} disabled={pending}>
        Sil
      </button>
    </div>
  );
}
