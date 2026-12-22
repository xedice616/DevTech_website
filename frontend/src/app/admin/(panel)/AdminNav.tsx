"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ENTITIES } from "../_lib/config";

export function AdminNav() {
  const pathname = usePathname();
  const items = [
    { key: "", labelAz: "İdarə paneli", href: "/admin" },
    ...ENTITIES.map((e) => ({ key: e.key, labelAz: e.labelSingularAz, href: `/admin/${e.key}` })),
    { key: "members", labelAz: "Üzvlər (reytinq)", href: "/admin/members" },
    { key: "points", labelAz: "Ballar (reytinq)", href: "/admin/points" },
  ];
  return (
    <nav className="adm__nav">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className={`adm__navlink${active ? " adm__navlink--active" : ""}`}>
            {item.labelAz}
          </Link>
        );
      })}
    </nav>
  );
}
