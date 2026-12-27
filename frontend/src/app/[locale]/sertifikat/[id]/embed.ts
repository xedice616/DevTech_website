import type { CertificateAssets } from "./certificate";

/** Azerbaijani and English text needs these two subsets; the others would only make the file larger. */
const NEEDED = [0x41, 0x18f];

async function dataUri(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`could not load ${url}`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(blob);
  });
}

function covers(unicodeRange: string, code: number): boolean {
  if (!unicodeRange) return true;
  return unicodeRange.split(",").some((part) => {
    const [from, to] = part.trim().replace(/^U\+/i, "").split("-");
    const start = Number.parseInt(from ?? "", 16);
    return code >= start && code <= (to ? Number.parseInt(to, 16) : start);
  });
}

/** The page's own @font-face rules for one family, with their files written into them. */
async function fontCss(family: string): Promise<string> {
  const rules: CSSFontFaceRule[] = [];
  const collect = (list: CSSRuleList) => {
    for (const rule of list) {
      if (rule instanceof CSSFontFaceRule) rules.push(rule);
      else if ("cssRules" in rule) collect(rule.cssRules as CSSRuleList);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      collect(sheet.cssRules);
    } catch {
      // A style sheet from another origin (a browser extension) cannot be read.
    }
  }
  const wanted = rules.filter(({ style }) => {
    const name = style.getPropertyValue("font-family").replace(/["']/g, "").trim();
    return name === family && NEEDED.some((code) => covers(style.getPropertyValue("unicode-range"), code));
  });
  const faces = await Promise.all(
    wanted.map(async (rule) => {
      const file = /url\(["']?([^"')]+)["']?\)/.exec(rule.style.getPropertyValue("src"))?.[1];
      if (!file) return "";
      const base = rule.parentStyleSheet?.href ?? document.baseURI;
      const descriptor = (name: string) => {
        const value = rule.style.getPropertyValue(name);
        return value ? `${name}:${value};` : "";
      };
      return `@font-face{font-family:'${family}';${descriptor("font-weight")}${descriptor("font-stretch")}${descriptor("unicode-range")}src:url(${await dataUri(new URL(file, base).href)}) format('woff2')}`;
    }),
  );
  return faces.join("");
}

/** Everything the certificate needs, carried inside the image itself. */
export async function embedAssets(pictures: { logo: string; lumi: string }): Promise<CertificateAssets> {
  const root = getComputedStyle(document.documentElement);
  const familyOf = (variable: string) => root.getPropertyValue(variable).split(",")[0]?.replace(/["']/g, "").trim() ?? "";
  const display = familyOf("--font-archivo");
  const sans = familyOf("--font-onest");
  const [displayCss, sansCss, logo, lumi] = await Promise.all([fontCss(display), fontCss(sans), dataUri(pictures.logo), dataUri(pictures.lumi)]);
  return { display: `'${display}',Arial,sans-serif`, sans: `'${sans}',Arial,sans-serif`, css: displayCss + sansCss, logo, lumi };
}
