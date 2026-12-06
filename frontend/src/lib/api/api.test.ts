import { describe, expect, it, vi } from "vitest";
import { sendContactMessage } from "./contact";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("sendContactMessage", () => {
  const values = { fullName: "Ad Soyad", email: "a@b.az", subject: "Salam", message: "Bir neçə söz yazıram.", locale: "az", website: "" };

  it("treats only 202 as success", async () => {
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 202 })))).toEqual({ kind: "accepted" });
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 200 })))).toEqual({ kind: "failed" });
  });

  it("reports a missing endpoint, rate limit and network errors honestly", async () => {
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(json({ status: 404 }, 404))).then((r) => r.kind)).toBe("failed");
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 429 }))).then((r) => r.kind)).toBe("rateLimited");
    expect(await sendContactMessage(values, vi.fn().mockRejectedValue(new TypeError("offline"))).then((r) => r.kind)).toBe("failed");
  });

  it("maps server validation codes to fields", async () => {
    const problem = { status: 400, errors: [{ field: "email", code: "email.invalid" }, { field: "message", code: "message.tooShort" }] };
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(json(problem, 400)))).toEqual({
      kind: "invalid",
      errors: { email: "invalid", message: "tooShort" },
    });
  });
});
