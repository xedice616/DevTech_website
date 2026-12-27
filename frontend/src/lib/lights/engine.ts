import { isStill, subscribeStill } from "./motion";

/**
 * The lights that write the words in the hero: one per registered member.
 *
 * Every light is an oscillator that blinks at its own pace. `coupling` pulls them toward a common rhythm (Kuramoto's
 * model of how fireflies fall into step). They gather in the element marked `data-lights`, inside the letters of the
 * word its `data-word` points at.
 *
 * Positions are stored relative to that element, so a resting light scrolls with the page instead of chasing it. One
 * canvas covers the viewport, lets every click through, and stops drawing when the words are off screen.
 */

type Point = [number, number];

interface Light {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  phase: number;
  pace: number;
  delay: number;
  hit: boolean;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Share of the glow that stays between two beats. */
const REST = 0.42;

/** Canvas fonts take the width by name, computed styles give it in percent. */
const WIDTHS: Record<string, string> = {
  "62.5%": "extra-condensed",
  "75%": "condensed",
  "87.5%": "semi-condensed",
  "112.5%": "semi-expanded",
  "125%": "expanded",
};

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
};
/** Repeatable scatter: the same light always lands in the same spot. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function stamp(size: number, stops: [number, string][]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d");
  if (c) {
    const r = size / 2;
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    for (const [at, color] of stops) g.addColorStop(at, color);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  }
  return canvas;
}

export class LightEngine {
  private readonly c: CanvasRenderingContext2D | null;
  private readonly lights: Light[];
  private readonly scene: HTMLElement | null;
  private entered = false;
  /** Which word is being written. */
  private shows = "";
  private box: Box = { left: 0, top: 0, width: 0, height: 0 };
  private w = 0;
  private h = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private since = 0;
  private started = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, seen: false, inside: false };
  private wave: { x: number; y: number; at: number } | null = null;

  private readonly glow = stamp(96, [
    [0, "#fff"],
    [0.1, "#e6f6ff"],
    [0.17, "rgba(171,229,253,.85)"],
    [0.36, "rgba(64,160,245,.28)"],
    [1, "rgba(43,143,240,0)"],
  ]);
  private readonly lamp = stamp(128, [
    [0, "rgba(214,240,255,.95)"],
    [0.25, "rgba(120,196,255,.55)"],
    [0.6, "rgba(43,126,226,.2)"],
    [1, "rgba(15,82,186,0)"],
  ]);
  /** Letterforms (and the word before, while it fades), the light falling on them, and the two combined. */
  private mask = document.createElement("canvas");
  private before = document.createElement("canvas");
  private turned = 0;
  private cutFor = "";
  private written: Point[] = [];
  private readonly fall = document.createElement("canvas");
  private readonly lit = document.createElement("canvas");

  private readonly cleanup: (() => void)[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    count: number,
  ) {
    this.c = canvas.getContext("2d");
    this.scene = document.querySelector<HTMLElement>("[data-lights]");
    this.lights = Array.from({ length: count }, (_, i) => ({
      x: noise(i + 1),
      y: noise(i + 900),
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      phase: noise(i + 50) * TAU,
      pace: 2.1 + (noise(i + 400) - 0.5) * 1.1,
      delay: noise(i + 700) * 0.5,
      hit: false,
    }));
    if (!this.c || !this.scene || count === 0) return;

    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => {
      window.addEventListener(type, fn, { passive: true });
      this.cleanup.push(() => window.removeEventListener(type, fn));
    };
    on("scroll", () => this.wake());
    on("resize", () => this.resize());
    on("pointermove", (e) => this.move(e));
    on("pointerdown", (e) => this.press(e));
    const visible = () => this.wake();
    document.addEventListener("visibilitychange", visible);
    this.cleanup.push(() => document.removeEventListener("visibilitychange", visible));
    this.cleanup.push(subscribeStill(() => this.wake()));

    const seen = new IntersectionObserver(() => this.wake());
    seen.observe(this.scene);
    const moved = new MutationObserver(() => this.wake());
    moved.observe(this.scene, { attributes: true, attributeFilter: ["data-word"] });
    this.cleanup.push(() => seen.disconnect(), () => moved.disconnect());

    this.started = performance.now();
    this.resize();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    for (const fn of this.cleanup) fn();
  }

  // ------------------------------------------------------------------------------------------------ input

  private move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const p = this.pointer;
    p.tx = e.clientX;
    p.ty = e.clientY;
    if (!p.seen) {
      p.x = p.tx;
      p.y = p.ty;
      p.seen = true;
    }
    p.inside = Boolean((e.target as Element | null)?.closest?.("[data-lights-play]"));
  }

  /** A press sends a wave out: every light it passes fires, and for a while they all blink together. */
  private press(e: PointerEvent) {
    const target = e.target as Element | null;
    if (!target?.closest?.("[data-lights-play]") || target.closest("a, button, input")) return;
    this.wave = { x: e.clientX - this.box.left, y: e.clientY - this.box.top, at: performance.now() };
    for (const q of this.lights) q.hit = false;
    this.wake();
  }

  // ------------------------------------------------------------------------------------------------ layout

  private resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.box.width = 0; // forces the word to be laid out again
    this.wake();
  }

  /** The first time the words are on screen: the lights start scattered over the page and fly in. */
  private enter(box: Box) {
    this.entered = true;
    this.since = performance.now();
    for (const q of this.lights) {
      q.x = q.x * this.w - box.left;
      q.y = q.y * this.h * 0.9 - box.top;
    }
    this.place(box);
  }

  /** Where each light rests, measured from the element's top left corner. */
  private place(box: Box) {
    const el = this.scene;
    if (!el) return;
    this.box = box;
    this.shows = el.dataset.word ?? "";
    this.cut(el, box);
    const spots = this.written;
    // Words are written left to right by whichever light is nearest, so a change of word flows instead of scrambling.
    const order = [...this.lights].sort((a, b) => a.x - b.x);
    for (const [i, q] of order.entries()) {
      const spot = spots[Math.floor((i * spots.length) / order.length)] ?? [box.width / 2, box.height / 2];
      q.tx = spot[0];
      q.ty = spot[1];
      if (isStill()) {
        q.x = q.tx;
        q.y = q.ty;
      }
    }
  }

  /** Cuts the current word out once, so each frame only has to pour light through it. */
  private cut(el: HTMLElement, box: Box) {
    const width = Math.max(1, Math.round(box.width * this.dpr));
    const height = Math.max(1, Math.round(box.height * this.dpr));
    const id = `${this.shows}:${width}:${height}`;
    if (id === this.cutFor) return;
    this.cutFor = id;
    [this.mask, this.before] = [this.before, this.mask];
    if (this.before.width !== width || this.before.height !== height) this.turned = 0; // resized: nothing to fade from
    this.mask.width = this.lit.width = width;
    this.mask.height = this.lit.height = height;
    this.fall.width = Math.max(1, Math.round(box.width / 5));
    this.fall.height = Math.max(1, Math.round(box.height / 5));
    this.written = [];
    const word = el.children[Number(this.shows)] as HTMLElement | undefined;
    const c = this.mask.getContext("2d");
    if (!c || !word) return;
    const style = getComputedStyle(word);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.font = `${style.fontWeight} ${WIDTHS[style.fontStretch] ?? "normal"} ${style.fontSize} ${style.fontFamily}`;
    c.textBaseline = "alphabetic";
    c.fillStyle = "#fff";
    for (const letter of word.children) {
      const r = letter.getBoundingClientRect();
      c.fillText(letter.textContent ?? "", r.left - box.left, r.bottom - box.top);
    }
    this.written = this.scatter(box, parseFloat(style.fontSize));
  }

  /** Spreads the lights evenly inside the letters, whatever the word and however many members there are. */
  private scatter(box: Box, em: number): Point[] {
    const k = Math.min(1, 260 / box.width);
    const [w, h] = [Math.ceil(box.width * k), Math.ceil(box.height * k)];
    const small = document.createElement("canvas");
    small.width = w;
    small.height = h;
    const c = small.getContext("2d", { willReadFrequently: true });
    if (!c) return [];
    c.drawImage(this.mask, 0, 0, w, h);
    const ink = c.getImageData(0, 0, w, h).data;
    const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && ink[(y * w + x) * 4 + 3]! > 150;
    const edge = Math.max(1, Math.round(em * k * 0.035));
    const room: Point[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (inside(x - edge, y) && inside(x + edge, y) && inside(x, y - edge) && inside(x, y + edge)) room.push([x, y]);
      }
    }
    if (room.length === 0) return [];
    // Best of a few candidates each time: the one farthest from every light already placed.
    const spots: Point[] = [];
    for (let i = 0; i < Math.min(this.lights.length, 400); i++) {
      let best = room[0]!;
      let far = -1;
      for (let j = 0; j < 16; j++) {
        const at = room[Math.floor(noise(i * 16 + j + 5) * room.length)]!;
        let near = Infinity;
        for (const [x, y] of spots) near = Math.min(near, (x - at[0]) ** 2 + (y - at[1]) ** 2);
        if (near > far) [best, far] = [at, near];
      }
      spots.push(best);
    }
    return spots.map(([x, y]): Point => [(x + 0.5) / k, (y + 0.5) / k]).sort((a, b) => a[0] - b[0]);
  }

  // ------------------------------------------------------------------------------------------------ frames

  private wake() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private readonly frame = (now: number) => {
    this.raf = 0;
    if (document.hidden || !this.c || !this.scene) return;
    const still = isStill();
    const dt = Math.min((now - this.last) / 1000, 0.04);
    this.last = now;

    const box = this.scene.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= window.innerHeight || box.width === 0) {
      this.c.setTransform(1, 0, 0, 1, 0, 0);
      this.c.clearRect(0, 0, this.canvas.width, this.canvas.height);
      return; // the words are off screen; scrolling wakes it again
    }
    if (!this.entered) this.enter(box);
    else if (still) this.place(box); // standing still means standing in place, wherever they were on the way
    else if (Math.abs(box.width - this.box.width) > 0.5 || Math.abs(box.height - this.box.height) > 0.5) this.place(box);
    else if ((this.scene.dataset.word ?? "") !== this.shows) {
      this.since = this.turned = now;
      this.place(box);
    } else this.box = box;

    if (!still) this.step(now, dt);
    this.paint(now, still);
    if (!still) this.raf = requestAnimationFrame(this.frame);
  };

  private coupling(now: number): number {
    if (this.wave && now - this.wave.at < 5000) return 2.4;
    // Strangers at first; with the word written they fall into step.
    return 0.2 + 1.9 * smooth(((now - this.since) / 1000 - 1.6) / 2.4);
  }

  private step(now: number, dt: number) {
    let sx = 0;
    let sy = 0;
    for (const q of this.lights) {
      sx += Math.cos(q.phase);
      sy += Math.sin(q.phase);
    }
    const order = Math.hypot(sx, sy) / this.lights.length;
    const mean = Math.atan2(sy, sx);
    const k = this.coupling(now) * order;

    const p = this.pointer;
    p.x += (p.tx - p.x) * Math.min(1, dt * 9);
    p.y += (p.ty - p.y) * Math.min(1, dt * 9);
    p.on += ((p.inside ? 1 : 0) - p.on) * Math.min(1, dt * 5);

    const px = p.x - this.box.left;
    const py = p.y - this.box.top;
    const reach = this.wave ? (now - this.wave.at) * 1.15 : 0;

    for (const [i, q] of this.lights.entries()) {
      q.phase += (q.pace + k * Math.sin(mean - q.phase)) * dt;
      if (now - this.since < q.delay * 900) continue;
      const dx = q.tx - q.x;
      const dy = q.ty - q.y;
      const swirl = i % 2 ? 8 : -8; // long flights curve, like something alive
      q.vx += (dx * 26 - dy * swirl) * dt;
      q.vy += (dy * 26 + dx * swirl) * dt;
      if (p.on > 0.05) {
        const [ax, ay] = [q.x - px, q.y - py];
        const d2 = ax * ax + ay * ay;
        if (d2 < 12100) {
          const push = ((1 - d2 / 12100) * 900 * dt * p.on) / Math.sqrt(d2 + 40);
          q.vx += ax * push;
          q.vy += ay * push;
        }
      }
      if (this.wave && !q.hit) {
        const [ax, ay] = [q.x - this.wave.x, q.y - this.wave.y];
        const d = Math.hypot(ax, ay);
        if (d < reach) {
          q.hit = true;
          q.phase = 0;
          q.vx += (ax / (d + 1)) * 26;
          q.vy += (ay / (d + 1)) * 26;
        }
      }
      const drag = 1 - 9 * dt;
      q.vx *= drag;
      q.vy *= drag;
      q.x += q.vx * dt * 4;
      q.y += q.vy * dt * 4;
    }
  }

  private brightness(q: Light, still: boolean) {
    if (still) return 0.36;
    // The word stays readable between two beats.
    return 0.2 + 0.8 * Math.pow((1 + Math.cos(q.phase)) / 2, 3);
  }

  private paint(now: number, still: boolean) {
    const c = this.c;
    if (!c) return;
    const size = this.w < 768 ? 0.5 : 1;
    const { left, top } = this.box;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    this.pour(c, now, still);

    c.globalCompositeOperation = "lighter";
    for (const [i, q] of this.lights.entries()) {
      const b = this.brightness(q, still);
      const sway = still ? 0 : Math.sin(now / 900 + i * 1.7) * 1.1;
      const s = (15 + 27 * b) * size;
      c.globalAlpha = REST + (1 - REST) * b;
      c.drawImage(this.glow, left + q.x - s, top + q.y - s + sway, s * 2, s * 2);
    }

    if (this.pointer.on > 0.02) {
      const s = 46 * this.pointer.on;
      c.globalAlpha = 0.9 * this.pointer.on;
      c.drawImage(this.glow, this.pointer.x - s, this.pointer.y - s, s * 2, s * 2);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  /** The letters are dark until light reaches them: from the members, and from the visitor's own pointer. */
  private pour(c: CanvasRenderingContext2D, now: number, still: boolean) {
    const f = this.fall.getContext("2d");
    const l = this.lit.getContext("2d");
    if (!f || !l) return;
    const { width, height, left, top } = this.box;
    if (width === 0) return;
    const k = this.fall.width / width;
    f.setTransform(k, 0, 0, k, 0, 0);
    f.globalCompositeOperation = "source-over";
    f.clearRect(0, 0, width, height);
    f.globalCompositeOperation = "lighter";
    const reach = height * 0.27;
    for (const q of this.lights) {
      const b = this.brightness(q, still);
      f.globalAlpha = 0.2 + 0.5 * b;
      const r = reach * (0.75 + 0.5 * b);
      f.drawImage(this.lamp, q.x - r, q.y - r, r * 2, r * 2);
    }
    const p = this.pointer;
    let torch = p.on;
    let [x, y] = [p.x - left, p.y - top];
    if (!p.seen && !still) {
      // Touch screens have no pointer, so a slow lamp wanders across instead.
      torch = 0.8;
      const t = (now - this.started) / 1000;
      x = width * (0.5 + 0.46 * Math.sin(t * 0.4));
      y = height * (0.5 + 0.34 * Math.sin(t * 0.63));
    }
    if (torch > 0.02) {
      const r = height * 0.62;
      f.globalAlpha = torch;
      f.drawImage(this.lamp, x - r, y - r, r * 2, r * 2);
    }
    f.globalAlpha = 1;

    const fade = still || !this.turned ? 1 : smooth((now - this.turned) / 800);
    c.globalCompositeOperation = "lighter";
    for (const [shape, alpha] of [[this.mask, fade], [this.before, 1 - fade]] as const) {
      if (alpha === 0) continue;
      l.setTransform(1, 0, 0, 1, 0, 0);
      l.globalCompositeOperation = "copy";
      l.drawImage(this.fall, 0, 0, this.lit.width, this.lit.height);
      l.globalCompositeOperation = "destination-in";
      l.drawImage(shape, 0, 0);
      c.globalAlpha = alpha;
      c.drawImage(this.lit, left, top, width, height);
    }
    c.globalAlpha = 1;
  }
}
