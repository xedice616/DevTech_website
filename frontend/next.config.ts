import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/config/security-headers";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // CSP and hardening headers on every response (src/config/security-headers.ts); HSTS is added by the host.
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders({ dev: process.env.NODE_ENV !== "production" }) }];
  },
  // `/api/v1/contact` is served by a Next.js route handler (src/app/api/v1/contact/route.ts) — same origin, no CORS,
  // no separate backend. Content is static (src/lib/content), so nothing else is proxied.
};

export default withNextIntl(nextConfig);
