import { describe, expect, it } from "vitest";
import { compareAz } from "./az-sort";

describe("compareAz", () => {
  it("follows the Azerbaijani alphabet", () => {
    expect(["Zaur", "Şəbnəm", "Xədicə", "Sona", "Əli", "Elgün", "Çinarə", "Cavid", "İlkin", "Hüseyn"].sort(compareAz)).toEqual([
      "Cavid", "Çinarə", "Elgün", "Əli", "Hüseyn", "Xədicə", "İlkin", "Sona", "Şəbnəm", "Zaur",
    ]);
  });

  it("puts a shorter name before a longer one that starts with it", () => {
    expect(["Elvin Abbasov", "Elvin"].sort(compareAz)).toEqual(["Elvin", "Elvin Abbasov"]);
  });
});
