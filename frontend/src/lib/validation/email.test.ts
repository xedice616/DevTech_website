import { describe, expect, it } from "vitest";
import { isEmail } from "./email";

describe("isEmail", () => {
  it("accepts any provider, the university's included", () => {
    for (const value of ["ad.soyad@gmail.com", "ad.soyad@std.beu.edu.az", "a+b@mail.co"]) expect(isEmail(value)).toBe(true);
  });

  it("rejects what cannot be an address", () => {
    for (const value of ["", "gmail.com", "ad@gmail", "ad soyad@gmail.com", "a@b@c.az", `${"a".repeat(250)}@gmail.com`]) expect(isEmail(value)).toBe(false);
  });
});
