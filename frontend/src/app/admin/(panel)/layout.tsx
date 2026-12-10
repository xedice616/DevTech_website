import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../_lib/actions";
import { AdminNav } from "./AdminNav";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Defense in depth — middleware already redirects, but never render the panel without a session.
  if (!user) redirect("/admin/login");

  return (
    <div className="adm__shell">
      <aside className="adm__side">
        <div className="adm__brand">
          Dev<span>Tech</span> Admin
        </div>
        <AdminNav />
        <div className="adm__side-foot">
          <small>{user.email}</small>
          <form action={signOut}>
            <button type="submit" className="adm__btn adm__btn--sm" style={{ width: "100%" }}>
              Çıxış
            </button>
          </form>
        </div>
      </aside>
      <main className="adm__main">{children}</main>
    </div>
  );
}
