/**
 * The certificate as one SVG string. The page shows it inline (its fonts and pictures come from the page); a download
 * renders the same string as an image, which cannot load anything, so there the fonts and pictures are embedded.
 */

export const WIDTH = 1600;
export const HEIGHT = 1131;

export interface CertificateData {
  fullName: string;
  eventTitle: string;
  dateText: string;
  certNo: number;
  verifyUrl: string;
}

export interface CertificateText {
  community: string;
  heading: string;
  awardedTo: string;
  forEvent: string;
  number: string;
  verify: string;
  /** English names the reason before the event, Azerbaijani after it. */
  reasonFirst: boolean;
}

export interface CertificateAssets {
  display: string;
  sans: string;
  logo: string;
  lumi: string;
  css?: string;
}

const PAPER = "#ffffff";
const INK = "#0a1322";
const MUTED = "#3c4e67";
const BLUE = "#0f52ba";
const NIGHT = "#05080f";

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** Words into at most `lines` lines of roughly equal length, never longer than `max` characters unless they must be. */
export function wrap(text: string, max: number, lines: number): string[] {
  const words = text.trim().split(/\s+/);
  const out: string[] = [];
  for (const word of words) {
    const last = out.at(-1);
    if (last !== undefined && (`${last} ${word}`.length <= max || out.length === lines)) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length), 1);

export function certificateSvg(data: CertificateData, text: CertificateText, assets: CertificateAssets): string {
  const line = (content: string, y: number, size: number, options: { weight?: number; stretch?: number; fill?: string; font?: string; x?: number; spacing?: number } = {}) => {
    const { weight = 500, stretch = 100, fill = INK, font = assets.sans, x = 104, spacing = 0 } = options;
    return `<text x="${x}" y="${y}" fill="${fill}" style="font-family:${font};font-size:${size}px;font-weight:${weight};font-stretch:${stretch}%;letter-spacing:${spacing}em">${escapeXml(content)}</text>`;
  };

  const name = wrap(data.fullName, 14, 2);
  const nameSize = Math.min(104, 900 / (longest(name) * 0.66));
  const title = wrap(data.eventTitle, 32, 3);
  const titleSize = Math.min(46, 860 / (longest(title) * 0.56));

  const body: string[] = [];
  let y = 452;
  const put = (content: string, size: number, gap: number, options?: Parameters<typeof line>[3]) => {
    y += gap;
    body.push(line(content, y, size, options));
  };
  put(text.awardedTo, 30, 0, { fill: MUTED });
  name.forEach((part, i) => put(part, nameSize, i === 0 ? nameSize * 0.72 + 38 : nameSize * 0.98, { font: assets.display, weight: 680, stretch: 116, fill: BLUE, spacing: -0.035 }));
  if (text.reasonFirst) put(text.forEvent, 30, 72, { fill: MUTED });
  title.forEach((part, i) => put(part, titleSize, i === 0 ? (text.reasonFirst ? titleSize + 14 : 84) : titleSize * 1.16, { weight: 700 }));
  if (!text.reasonFirst) put(text.forEvent, 30, 48, { fill: MUTED });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escapeXml(`${text.heading}: ${data.fullName}, ${data.eventTitle}, ${data.dateText}`)}">
<defs>
${assets.css ? `<style>${assets.css}</style>` : ""}
<radialGradient id="cert-light" gradientUnits="userSpaceOnUse" cx="1330" cy="620" r="470"><stop offset="0" stop-color="#2b8ff0" stop-opacity=".85"/><stop offset=".45" stop-color="#1454ab" stop-opacity=".55"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="${PAPER}"/>
<path d="M1262 0H1600V1131H980Z" fill="${NIGHT}"/>
<path d="M1262 0H1600V1131H980Z" fill="url(#cert-light)"/>
<path d="M1246 0H1254L972 1131H964Z" fill="#abe5fd"/>
<image href="${assets.logo}" x="1322" y="66" width="220" height="58" style="mix-blend-mode:lighten"/>
<image href="${assets.lumi}" x="1088" y="372" width="480" height="480"/>
${line(text.community, 130, 28, { weight: 600, fill: MUTED })}
${line(text.heading, 288, 126, { font: assets.display, weight: 760, stretch: 118, spacing: -0.045 })}
<path d="M104 344H1100" stroke="${INK}" stroke-width="3"/>
${body.join("\n")}
${line(`${data.dateText}, ${text.number}`, 978, 28, { weight: 700 })}
${line(text.verify, 1022, 19, { fill: MUTED })}
${line(data.verifyUrl, 1050, 18, { weight: 600 })}
</svg>`;
}
