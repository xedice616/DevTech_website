import { useId } from "react";

/**
 * Built-in themed cover illustrations for community projects, drawn when a project has no cover photo.
 * Each `kind` gives the card its own visual identity (ARCHITECTURE §15) using the DevTech palette —
 * deep navy, sky blue and ice white — with gentle gradients instead of neon fills. Decorative only.
 */
const MINT = "#64c0ff"; // sky-blue accent
const CREAM = "#eaf3ff"; // ice white
const SAGE = "#86b6f2"; // soft blue

export type ProjectVisualKind = "bus" | "parking" | "route";

function isKind(value: string | null): value is ProjectVisualKind {
  return value === "bus" || value === "parking" || value === "route";
}

export function hasProjectVisual(value: string | null): boolean {
  return isKind(value);
}

export function ProjectVisual({ kind }: { kind: string | null }) {
  const safe: ProjectVisualKind = isKind(kind) ? kind : "bus";
  // Unique per instance so the card art and the dialog art never share gradient ids in the DOM.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const bgId = `pv-bg-${uid}`;
  const glowId = `pv-glow-${uid}`;
  return (
    <svg
      viewBox="0 0 400 225"
      role="img"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      className="project__art"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a2040" />
          <stop offset="1" stopColor="#060f24" />
        </linearGradient>
        <radialGradient id={glowId} cx="0.78" cy="0.22" r="0.9">
          <stop offset="0" stopColor={MINT} stopOpacity="0.22" />
          <stop offset="0.5" stopColor={MINT} stopOpacity="0.06" />
          <stop offset="1" stopColor={MINT} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${bgId})`} />
      <rect width="400" height="225" fill={`url(#${glowId})`} />
      {safe === "bus" && <BusArt />}
      {safe === "parking" && <ParkingArt />}
      {safe === "route" && <RouteArt />}
    </svg>
  );
}

/** Bus tracking — a winding route with stops, a bus marker and live signal arcs. */
function BusArt() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M40 180 C 110 180, 120 120, 185 120 S 300 90, 360 54"
        stroke={SAGE}
        strokeOpacity="0.5"
        strokeWidth="2.5"
        strokeDasharray="1 10"
      />
      {[
        [40, 180],
        [130, 150],
        [250, 104],
        [360, 54],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill={CREAM} fillOpacity="0.55" stroke="none" />
      ))}
      {/* Bus marker on the route */}
      <g transform="translate(166 86)">
        <rect x="0" y="0" width="68" height="40" rx="9" fill="#0a1226" stroke={MINT} strokeWidth="2.25" />
        <rect x="9" y="9" width="21" height="13" rx="3" fill={MINT} fillOpacity="0.9" stroke="none" />
        <rect x="38" y="9" width="21" height="13" rx="3" fill={CREAM} fillOpacity="0.28" stroke="none" />
        <circle cx="16" cy="36" r="5" fill="#0a1226" stroke={CREAM} strokeWidth="2.25" />
        <circle cx="52" cy="36" r="5" fill="#0a1226" stroke={CREAM} strokeWidth="2.25" />
      </g>
      {/* Live signal arcs */}
      <g transform="translate(246 70)" stroke={MINT} strokeWidth="2.25">
        <path d="M0 14 A 14 14 0 0 1 14 0" strokeOpacity="0.9" />
        <path d="M-7 21 A 21 21 0 0 1 21 -7" strokeOpacity="0.5" />
        <path d="M-14 28 A 28 28 0 0 1 28 -14" strokeOpacity="0.28" />
      </g>
    </g>
  );
}

/** Smart parking — a bay grid with one free spot highlighted and a parking badge. */
function ParkingArt() {
  const bays = [60, 110, 160, 210, 260];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="48" y="70" width="268" height="104" rx="10" stroke={SAGE} strokeOpacity="0.35" strokeWidth="2" />
      {bays.map((x) => (
        <line key={x} x1={x} y1="70" x2={x} y2="174" stroke={SAGE} strokeOpacity="0.3" strokeWidth="2" />
      ))}
      <line x1="48" y1="122" x2="316" y2="122" stroke={SAGE} strokeOpacity="0.18" strokeWidth="1.5" />
      {/* Free highlighted bay */}
      <rect x="112" y="126" width="44" height="44" rx="6" fill={MINT} fillOpacity="0.14" stroke={MINT} strokeWidth="2.25" />
      <path d="M126 160 v-20 h7 a5 5 0 0 1 0 10 h-7" stroke={MINT} strokeWidth="2.5" />
      {/* An occupied bay with a car silhouette */}
      <g transform="translate(212 78)">
        <rect x="0" y="6" width="44" height="18" rx="5" fill={CREAM} fillOpacity="0.2" stroke={CREAM} strokeOpacity="0.4" strokeWidth="2" />
        <circle cx="12" cy="24" r="4" fill="#0a1226" stroke={CREAM} strokeOpacity="0.5" strokeWidth="2" />
        <circle cx="32" cy="24" r="4" fill="#0a1226" stroke={CREAM} strokeOpacity="0.5" strokeWidth="2" />
      </g>
      {/* Parking badge */}
      <g transform="translate(300 52)">
        <circle cx="0" cy="0" r="18" fill="#0a1226" stroke={MINT} strokeWidth="2.25" />
        <path d="M-5 9 v-18 h6 a6 6 0 0 1 0 12 h-6" stroke={MINT} strokeWidth="2.5" />
      </g>
    </g>
  );
}

/** RouteCast — a document turned into audio: a page, a flow arrow and a sound wave with headphones. */
function RouteArt() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Document */}
      <g transform="translate(58 58)">
        <rect x="0" y="0" width="78" height="100" rx="8" fill="#0a1226" stroke={CREAM} strokeOpacity="0.45" strokeWidth="2.25" />
        {[20, 34, 48, 62, 76].map((y, i) => (
          <line key={y} x1="14" y1={y} x2={i % 2 ? 50 : 64} y2={y} stroke={CREAM} strokeOpacity="0.3" strokeWidth="2.5" />
        ))}
      </g>
      {/* Flow arrow */}
      <path d="M150 108 h46" stroke={SAGE} strokeWidth="2.5" strokeDasharray="1 9" />
      <path d="M190 100 l10 8 -10 8" stroke={MINT} strokeWidth="2.5" />
      {/* Sound wave */}
      <g transform="translate(214 108)" stroke={MINT} strokeWidth="3">
        {[16, 30, 46, 26, 14].map((h, i) => (
          <line key={h + "-" + i} x1={i * 14} y1={-h / 2} x2={i * 14} y2={h / 2} strokeOpacity={0.5 + i * 0.1} />
        ))}
      </g>
      {/* Headphones */}
      <g transform="translate(300 74)" stroke={CREAM} strokeOpacity="0.8" strokeWidth="2.5">
        <path d="M0 26 v-6 a22 22 0 0 1 44 0 v6" />
        <rect x="-4" y="24" width="12" height="22" rx="5" fill="#0a1226" />
        <rect x="36" y="24" width="12" height="22" rx="5" fill="#0a1226" />
      </g>
    </g>
  );
}
