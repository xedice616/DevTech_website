import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Lumi } from "@/components/mascot/Lumi";

/** Sign-up and login: Lumi on one side, the form on the other. On a phone the form comes alone, first thing. */
export function AuthLayout({ locale, title, intro, children, footer }: {
  locale: string;
  title: string;
  intro: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <PageShell homeHref={`/${locale}`}>
      <div className="auth surface-dark">
        <div className="auth__side">
          <Lumi sizes="30rem" />
        </div>
        <div className="auth__sheet surface-light">
          <div className="auth__in">
            <h1 className="wide text-h2">{title}</h1>
            <p className="mt-3 text-fg-muted">{intro}</p>
            {children}
            <p className="mt-7 text-fg-muted">{footer}</p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
