import type { ReactNode } from "react";

/**
 * Line drawings for projects without a photo, one per theme. Colours come from the panel they sit on:
 * --art-main (the subject), --art-soft (surroundings), --art-line (structure), --art-deep (bodies).
 */
const main = { stroke: "var(--art-main)" };
const soft = { stroke: "var(--art-soft)" };
const line = { stroke: "var(--art-line)" };
const deep = { fill: "var(--art-deep)" };

const CARS = [[61, 16], [117, 16], [229, 16], [61, 146], [173, 146], [229, 146], [285, 16], [5, 146], [285, 146]] as const;
const PAGE_LINES = [[24, 58], [40, 44], [56, 60], [72, 38], [88, 54], [104, 30]] as const;
const WAVE = [16, 34, 58, 30, 74, 48, 92, 40, 64, 26, 50, 18, 34];
const BAYS = Array.from({ length: 8 }, (_, i) => -6 + i * 56);

const DRAWINGS: Record<string, { viewBox: string; art: ReactNode }> = {
  /** A bus on its route, its position broadcast live. */
  bus: {
    viewBox: "20 10 380 200",
    art: (
      <>
        <path className="art-route" d="M-40 188 C 90 190,120 120,185 120 S 300 90,440 22" style={line} strokeWidth="2.5" strokeDasharray="1 9" />
        {([[40, 178], [112, 152], [262, 101], [360, 58]] as const).map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="4.5" style={{ fill: "var(--art-soft)" }} />
        ))}
        <g transform="translate(150 74) scale(1.35)">
          <rect width="68" height="40" rx="9" style={{ ...deep, ...main }} strokeWidth="2" />
          <rect x="9" y="9" width="21" height="13" rx="3" style={{ fill: "var(--art-main)" }} />
          <rect x="38" y="9" width="21" height="13" rx="3" style={{ fill: "var(--art-soft)" }} fillOpacity=".4" />
          <circle cx="16" cy="38" r="5.5" style={{ ...deep, ...soft }} strokeWidth="2" />
          <circle cx="52" cy="38" r="5.5" style={{ ...deep, ...soft }} strokeWidth="2" />
        </g>
        <g transform="translate(262 58)" style={main} strokeWidth="2.5" className="art-signal">
          <path d="M0 14A14 14 0 0 1 14 0" />
          <path d="M-7 21A21 21 0 0 1 21-7" strokeOpacity=".6" />
          <path d="M-14 28A28 28 0 0 1 28-14" strokeOpacity=".32" />
        </g>
      </>
    ),
  },
  /** A car park from above, the one free bay lit. */
  parking: {
    viewBox: "48 0 230 184",
    art: (
      <>
        <g style={line} strokeWidth="2.25">
          {BAYS.map((x) => (
            <path key={x} d={`M${x} -20V96M${x} 134V260`} />
          ))}
        </g>
        {CARS.map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <rect width="34" height="68" rx="9" style={deep} fillOpacity=".88" />
            <rect x="6" y="14" width="22" height="13" rx="3.5" style={{ fill: "var(--art-soft)" }} fillOpacity=".55" />
            <rect x="6" y="46" width="22" height="9" rx="3" style={{ fill: "var(--art-soft)" }} fillOpacity=".35" />
          </g>
        ))}
        <rect x="167" y="6" width="46" height="86" rx="7" style={{ fill: "var(--art-main)", stroke: "var(--art-main)" }} fillOpacity=".16" strokeWidth="3" />
        <path d="M182 66V34h10a9 9 0 0 1 0 18h-10" style={main} strokeWidth="5" />
        <path d="M118 115h58" style={main} strokeWidth="3" strokeDasharray="1 8" />
        <path d="M168 107l10 8-10 8" style={main} strokeWidth="3" />
      </>
    ),
  },
  /** A page of notes becoming sound. */
  route: {
    viewBox: "30 -6 352 235",
    art: (
      <>
        <g transform="translate(46 44)">
          <rect width="92" height="124" rx="8" style={{ ...deep, ...soft }} strokeWidth="2.25" />
          {PAGE_LINES.map(([y, w]) => (
            <path key={y} d={`M15 ${y}h${w}`} style={soft} strokeOpacity=".6" strokeWidth="3" />
          ))}
        </g>
        <path d="M152 106h34" style={line} strokeWidth="3" strokeDasharray="1 9" />
        <g style={main} strokeWidth="5" className="art-wave">
          {WAVE.map((h, i) => (
            <path key={i} d={`M${206 + i * 13} ${106 - h / 2}v${h}`} strokeOpacity={0.45 + i * 0.04} />
          ))}
        </g>
      </>
    ),
  },
};

export function hasProjectVisual(kind: string | null): kind is string {
  return kind !== null && kind in DRAWINGS;
}

export function ProjectVisual({ kind }: { kind: string }) {
  const drawing = DRAWINGS[kind];
  if (!drawing) return null;
  return (
    <svg viewBox={drawing.viewBox} preserveAspectRatio="xMidYMid slice" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {drawing.art}
    </svg>
  );
}
