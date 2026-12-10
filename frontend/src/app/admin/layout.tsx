import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./admin.css";

export const metadata: Metadata = {
  title: "DevTech Admin",
  robots: { index: false, follow: false },
};

// The admin panel is a non-localized area (outside /az, /en). Auth is enforced in middleware (src/proxy.ts)
// and re-checked in the panel layout.
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="adm">{children}</div>;
}
