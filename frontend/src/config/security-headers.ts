/**
 * HTTP security headers for every Next.js response (ARCHITECTURE §13), applied in next.config.ts.
 * HSTS is set by Caddy, which is the only component that knows the connection is HTTPS (deploy/Caddyfile).
 *
 * Content-Security-Policy — what the site actually loads (checked in Stage 3 with the production build):
 * - scripts: only its own bundles. Next.js App Router also emits small inline scripts (RSC payload, bootstrap), so
 *   `'unsafe-inline'` is needed unless every page uses per-request nonces. The site renders no user-supplied HTML
 *   (React escapes everything; FAQ answers and stories are plain text), so the remaining inline-script risk is low;
 *   a nonce-based policy is the upgrade path (docs/DEPLOYMENT.md). Dev mode also needs `'unsafe-eval'` (HMR).
 * - styles: own CSS plus React `style` attributes (hero/firefly animations) → `'unsafe-inline'`.
 * - fonts: self-hosted by next/font; images: own files and `/_next/image` (+ data:/blob: for placeholders/WebGL).
 * - connections: same origin only (`/api/*` is proxied by Next.js). Dev mode adds WebSocket for HMR.
 * - no plugins, no framing, forms post only to this origin.
 */

export type SecurityHeader = { key: string; value: string };

/** Origin of the Supabase project (content DB, auth, storage), if configured — e.g. https://xyz.supabase.co. */
function supabaseOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy({ dev }: { dev: boolean }): string {
  // Supabase: storage images load on the public site (img-src); auth + storage uploads are XHR from the
  // admin panel (connect-src).
  const supabase = supabaseOrigin();
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Vercel Web Analytics loads its small script from va.vercel-scripts.com; its beacon is first-party
    // (/_vercel/insights/*), so connect-src stays 'self'.
    "script-src": ["'self'", "'unsafe-inline'", "https://va.vercel-scripts.com", ...(dev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...(supabase ? [supabase] : [])],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(supabase ? [supabase] : []), ...(dev ? ["ws:", "wss:"] : [])],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "media-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

export function securityHeaders({ dev }: { dev: boolean }): SecurityHeader[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy({ dev }) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Legacy equivalent of frame-ancestors 'none' for older browsers.
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
