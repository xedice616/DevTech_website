import { describe, expect, it } from "vitest";
import { certificateSvg, wrap } from "./certificate";

const text = { community: "C", heading: "SERTİFİKAT", awardedTo: "A", forEvent: "F", number: "№1", verify: "V:", reasonFirst: false };
const assets = { display: "Archivo", sans: "Onest", logo: "/logo.png", lumi: "/lumi.png" };
const data = { fullName: "Aysel Əliyeva", eventTitle: "Tech MeetUp", dateText: "8 dekabr 2026", certNo: 1, verifyUrl: "devtech.az/x" };

describe("certificateSvg", () => {
  it("shows the name, the event, the date and the address to check it at", () => {
    const svg = certificateSvg(data, text, assets);
    for (const part of ["Aysel Əliyeva", "Tech MeetUp", "8 dekabr 2026", "devtech.az/x"]) expect(svg).toContain(part);
  });

  it("escapes text that comes from people", () => {
    const svg = certificateSvg({ ...data, fullName: '<script>"&' }, text, assets);
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;&quot;&amp;");
  });

  it("is well-formed XML, or it could not be downloaded", () => {
    const doc = new DOMParser().parseFromString(certificateSvg(data, text, assets), "image/svg+xml");
    expect(doc.querySelector("parsererror")).toBeNull();
  });
});

describe("wrap", () => {
  it("breaks between words and never drops one", () => {
    expect(wrap("Məhəmməd Rza Cahangirov", 14, 2)).toEqual(["Məhəmməd Rza", "Cahangirov"]);
    expect(wrap("a b c d e f", 1, 2).join(" ")).toBe("a b c d e f");
  });
});
