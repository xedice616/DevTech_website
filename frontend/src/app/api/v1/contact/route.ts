import { NextResponse } from "next/server";
import { CONTACT_FIELDS, normalizeContact, validateContact, type ContactValues } from "@/lib/validation/contact";

/**
 * Contact endpoint (replaces the former Spring Boot `POST /api/v1/contact`). Receives a message from the contact
 * form and emails it to the site owner via Resend. There is no database: a message that cannot be emailed is not
 * stored, so the visitor is told it failed and can retry.
 *
 * Responses mirror the old API so the browser client (`@/lib/api/contact`) is unchanged:
 *   202 accepted · 400 `{errors:[{field,code}]}` · 429 rate limited (Retry-After) · anything else → failure.
 *
 * Secrets (RESEND_API_KEY) are read only here, on the server, and are never sent to the browser or put in a response.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024; // mirrors the old 16 KB request-body limit
const LOCALES = new Set(["az", "en"]);

// -- Rate limit: 3 per 10 min and 10 per day, per client IP. In-memory sliding windows.
// NOTE: on serverless this is best-effort (per instance, reset on cold start); the email provider's own daily cap is
// the hard backstop. For strict global limits across instances, back this with a shared store (e.g. a free KV).
const SHORT_LIMIT = 3;
const SHORT_WINDOW_MS = 10 * 60 * 1000;
const DAILY_LIMIT = 10;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
const attempts = new Map<string, number[]>();

/** @returns seconds to wait when the limit is exceeded, otherwise null (and records the attempt). */
function rateLimit(ip: string, now: number): number | null {
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < DAILY_WINDOW_MS);
  const short = recent.filter((t) => now - t < SHORT_WINDOW_MS);
  if (short.length >= SHORT_LIMIT) return Math.ceil((SHORT_WINDOW_MS - (now - short[0]!)) / 1000);
  if (recent.length >= DAILY_LIMIT) return Math.ceil((DAILY_WINDOW_MS - (now - recent[0]!)) / 1000);
  recent.push(now);
  attempts.set(ip, recent);
  // Opportunistic cleanup so the map cannot grow without bound.
  if (attempts.size > 5000) for (const [key, times] of attempts) if (times.every((t) => now - t >= DAILY_WINDOW_MS)) attempts.delete(key);
  return null;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function validationProblem(errors: Record<string, string>) {
  // Shape the old backend used: `errors: [{ field, code }]` with code "<field>.<reason>". Field errors come first in
  // CONTACT_FIELDS order; any other key (e.g. locale) follows. The client ignores fields it does not know.
  const fieldOrder = (f: string) => {
    const i = (CONTACT_FIELDS as readonly string[]).indexOf(f);
    return i === -1 ? CONTACT_FIELDS.length : i;
  };
  const list = Object.keys(errors)
    .sort((a, b) => fieldOrder(a) - fieldOrder(b))
    .map((field) => ({ field, code: `${field}.${errors[field]}` }));
  return NextResponse.json({ errors: list }, { status: 400, headers: { "Content-Type": "application/problem+json" } });
}

export async function POST(request: Request): Promise<Response> {
  // Guard body size before reading it all into memory.
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return NextResponse.json({ error: "Payload too large" }, { status: 413 });

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    raw = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");

  // Honeypot: a filled hidden field means a bot. Answer 202 exactly like a real success so it learns nothing.
  if (str(body.website).trim() !== "") return new NextResponse(null, { status: 202 });

  const locale = str(body.locale).trim();
  if (!LOCALES.has(locale)) return validationProblem({ locale: "invalid" });

  const values: ContactValues = normalizeContact({
    fullName: str(body.fullName),
    email: str(body.email),
    subject: str(body.subject),
    message: str(body.message),
  });

  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) return validationProblem(errors as Record<string, string>);

  const wait = rateLimit(clientIp(request), Date.now());
  if (wait !== null) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(wait) } });
  }

  const sent = await sendEmail(values, locale);
  if (!sent) return NextResponse.json({ error: "Could not send the message" }, { status: 502 });

  return new NextResponse(null, { status: 202 });
}

/**
 * Sends the message through Resend's REST API (no SDK dependency). Returns false on any failure without leaking the
 * reason to the caller. The visitor's address is the Reply-To, so the owner can reply straight from Gmail.
 */
async function sendEmail(values: ContactValues, locale: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.RESEND_FROM || "DevTech Contact <onboarding@resend.dev>";
  if (!apiKey || !to) {
    console.error("Contact email not configured (RESEND_API_KEY / CONTACT_TO_EMAIL missing).");
    return false;
  }

  const text = [
    `Name: ${values.fullName}`,
    `Email: ${values.email}`,
    `Subject: ${values.subject}`,
    `Language: ${locale}`,
    "",
    values.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: values.email,
        subject: `[DevTech] ${values.subject}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(`Contact email failed: Resend responded ${response.status}`);
      return false;
    }
    return true;
  } catch {
    console.error("Contact email failed: network error calling Resend.");
    return false;
  }
}
