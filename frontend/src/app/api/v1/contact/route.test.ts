import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

/** Build a POST Request for the contact endpoint. */
function post(body: Record<string, unknown>, ip = "203.0.113.1") {
  const text = JSON.stringify(body);
  return new Request("http://localhost/api/v1/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "content-length": String(text.length), "x-forwarded-for": ip },
    body: text,
  });
}

const valid = { fullName: "Aysel Məmmədova", email: "visitor@example.com", subject: "Salam", message: "Bir neçə söz yazıram.", locale: "az", website: "" };

describe("POST /api/v1/contact", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.com");
    vi.restoreAllMocks();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("emails the message and returns 202 on success", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 200 }));
    const res = await POST(post(valid, "198.51.100.1"));
    expect(res.status).toBe(202);
    expect(fetchSpy).toHaveBeenCalledOnce();
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    const sent = JSON.parse((init as RequestInit).body as string);
    expect(sent).toMatchObject({ to: ["owner@example.com"], reply_to: "visitor@example.com", subject: "[DevTech] Salam" });
    expect(sent.text).toContain("Subject: Salam");
    expect((init as RequestInit).headers).toMatchObject({ Authorization: "Bearer test-key" });
  });

  it("answers 202 for the honeypot without sending anything", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await POST(post({ ...valid, website: "bot" }, "198.51.100.2"));
    expect(res.status).toBe(202);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 400 with field codes for invalid input", async () => {
    const res = await POST(post({ ...valid, email: "not-an-email", message: "short" }, "198.51.100.3"));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.errors).toEqual(expect.arrayContaining([
      { field: "email", code: "email.invalid" },
      { field: "message", code: "message.tooShort" },
    ]));
  });

  it("rejects an unknown locale", async () => {
    const res = await POST(post({ ...valid, locale: "fr" }, "198.51.100.4"));
    expect(res.status).toBe(400);
    expect((await res.json()).errors).toEqual([{ field: "locale", code: "locale.invalid" }]);
  });

  it("rate limits after 3 messages in the short window", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 200 }));
    const ip = "198.51.100.5";
    for (let i = 0; i < 3; i++) expect((await POST(post(valid, ip))).status).toBe(202);
    const limited = await POST(post(valid, ip));
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("returns 502 when Resend fails, never leaking details", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("Resend internal detail", { status: 500 }));
    const res = await POST(post(valid, "198.51.100.6"));
    expect(res.status).toBe(502);
    expect(await res.text()).not.toContain("Resend internal detail");
  });

  it("returns 502 when email is not configured", async () => {
    vi.unstubAllEnvs();
    const res = await POST(post(valid, "198.51.100.7"));
    expect(res.status).toBe(502);
  });
});
