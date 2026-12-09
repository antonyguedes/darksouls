/**
 * A name written in fire (FireName.astro). The letters are real text; behind them a pixel fire burns from
 * their own shapes, on a coarse grid like the art's. The text is drawn again, unseen, in the same font, size
 * and place; the tops of the letters, where they meet the open air, are the fuel. Every step the heat climbs
 * one cell, drifts a cell sideways at random (with a slow sway) and cools, as in the old demo-scene fires;
 * the fuel burns unevenly along the word, so the fire rises in tongues that wander, and the counters of
 * o, e, a, d, g stay dark. Sparks leave from the tops. Colours: the art's fire palette (as in burn.ts).
 * A name that is a link flares up (hotter, taller, more sparks) while it is hovered or focused.
 * Runs only while on screen and freezes with the pause button; still mode (?qa=1 / reduced motion) draws one
 * settled frame.
 */
const root = document.documentElement;
const still = root.dataset.qa === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const paused = () => root.hasAttribute("data-paused");

const STEP = 1000 / 18; // a pixel-art pace, not a video one
const SUB = 4; // samples per cell, each way, when the letters are drawn again
const BASE_HEAT = 0.8; // where a letter meets the open air: the flames' base
const FLAME = 0.95; // average flame height, in font sizes

// heat → colour, from a red smoke at the tips to white-hot (below the first step: nothing)
const RAMP: [number, string][] = [
  [0.09, "#3d1008"],
  [0.19, "#6e1708"],
  [0.31, "#b8320f"],
  [0.45, "#f0601a"],
  [0.6, "#ff9a2e"],
  [0.76, "#ffd36b"],
  [0.9, "#fff3c4"],
];
const SPARK = ["#fff3c4", "#ffd36b", "#ff9a2e", "#f0601a", "#b8320f"].map(abgr);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const LUT_MAX = 1.2;
const LUT = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  const h = (i / 255) * LUT_MAX;
  for (const [from, hex] of RAMP) if (h >= from) LUT[i] = abgr(hex);
}

function abgr(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; wob: number };
type Fire = {
  host: HTMLElement;
  text: HTMLElement;
  base: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  cool: number;
  heat: Float32Array;
  tops: Int32Array;
  holes: Int32Array;
  img: ImageData | null;
  px: Uint32Array;
  sparks: Spark[];
  seen: boolean;
  gen: number;
  /** hovered or focused (1) or not (0), and the flare easing towards it */
  want: number;
  flare: number;
};

/** size the grid to the name and find its fuel: the cells the letters cover, their tops, their counters */
async function lay(f: Fire) {
  const gen = ++f.gen;
  const cs = getComputedStyle(f.text);
  const size = parseFloat(cs.fontSize);
  const word = f.text.textContent ?? "";
  const font = (px: number) => `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
  try {
    await document.fonts.load(font(size), word);
  } catch {
    /* the fallback font burns too */
  }
  if (gen !== f.gen) return false;
  const hr = f.host.getBoundingClientRect();
  const tr = f.text.getBoundingClientRect();
  const origin = f.base.getBoundingClientRect(); // where the text starts, on its baseline
  if (!hr.width || !tr.width) return false;

  const P = Math.max(2, Math.floor(size / 13)); // CSS px per fire pixel
  const padX = Math.round(size * 0.3);
  const left = Math.floor(Math.min(0, tr.left - hr.left - padX));
  const right = Math.ceil(Math.max(hr.width, tr.right - hr.left + padX));
  const top = -Math.round(size * 0.3); // a little above the box: the tallest tongues thin out there
  const bottom = Math.ceil(Math.max(hr.height, tr.bottom - hr.top));
  const W = Math.ceil((right - left) / P);
  const H = Math.ceil((bottom - top) / P);
  const c = f.canvas;
  c.width = W;
  c.height = H;
  Object.assign(c.style, { left: `${left}px`, top: `${top}px`, width: `${W * P}px`, height: `${H * P}px` });

  // the letters again, where the real ones are
  const m = document.createElement("canvas");
  m.width = W * SUB;
  m.height = H * SUB;
  const g = m.getContext("2d", { willReadFrequently: true })!;
  const k = SUB / P;
  g.font = font(size * k);
  const spacing = parseFloat(cs.letterSpacing);
  if (spacing && "letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing * k}px`;
  g.textBaseline = "alphabetic";
  g.fillStyle = "#fff";
  g.fillText(word, (origin.left - hr.left - left) * k, (origin.bottom - hr.top - top) * k);
  const a = g.getImageData(0, 0, m.width, m.height).data;
  const cover = new Float32Array(W * H);
  for (let y = 0; y < m.height; y++) {
    const row = ((y / SUB) | 0) * W;
    for (let x = 0; x < m.width; x++) cover[row + ((x / SUB) | 0)] += a[(y * m.width + x) * 4 + 3];
  }
  const solid = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) solid[i] = cover[i] > SUB * SUB * 255 * 0.3 ? 1 : 0;

  // the open air is what the edges reach without crossing a letter; the rest are the counters
  const air = new Uint8Array(W * H);
  const stack: number[] = [];
  const reach = (i: number) => {
    if (solid[i] || air[i]) return;
    air[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < W; x++) (reach(x), reach((H - 1) * W + x));
  for (let y = 0; y < H; y++) (reach(y * W), reach(y * W + W - 1));
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % W;
    if (x > 0) reach(i - 1);
    if (x < W - 1) reach(i + 1);
    if (i >= W) reach(i - W);
    if (i < (H - 1) * W) reach(i + W);
  }
  const tops: number[] = [];
  const holes: number[] = [];
  for (let i = 0; i < W * H; i++) {
    if (solid[i] && (i < W || air[i - W] === 1)) tops.push(i);
    else if (!solid[i] && !air[i]) holes.push(i);
  }

  f.W = W;
  f.H = H;
  f.cool = (BASE_HEAT - RAMP[0][0]) / Math.max(3, (FLAME * size) / P);
  f.heat = new Float32Array(W * H);
  f.tops = Int32Array.from(tops);
  f.holes = Int32Array.from(holes);
  f.img = f.ctx.createImageData(W, H);
  f.px = new Uint32Array(f.img.data.buffer);
  f.sparks = [];
  return true;
}

/** s: the fire's clock, in seconds */
function step(f: Fire, s: number) {
  const { W, H, heat } = f;
  f.flare += (f.want - f.flare) * 0.2;
  const cool = f.cool / (1 + 0.45 * f.flare); // a stoked fire climbs higher
  const gust = (0.93 + 0.05 * Math.sin(s * 1.9) + 0.04 * Math.sin(s * 5.1 + 1.3)) * (1 + 0.2 * f.flare);
  // the heat climbs a cell, drifts a cell sideways at random (the air sways slowly) and cools on the way
  const sway = 0.07 * Math.sin(s * 0.8) + 0.04 * Math.sin(s * 2.3 + 0.6);
  const toLeft = 0.2 + sway;
  const toRight = 0.8 + sway;
  for (let y = 0; y < H - 1; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const r = Math.random();
      const nx = r < toLeft ? x - 1 : r < toRight ? x : x + 1;
      if (nx < 0 || nx >= W) continue;
      const h = heat[row + W + x] - cool * (0.2 + 1.6 * Math.random());
      heat[row + nx] = h > 0 ? h : 0;
    }
  }
  // the tallest tongues thin out at the top instead of being cut
  for (let y = 0; y < 3 && y < H; y++) for (let x = 0; x < W; x++) heat[y * W + x] *= 0.55 + 0.15 * y;
  // the tops of the letters burn on, unevenly along the word: tongues that wander; the counters stay dark
  const { tops, holes } = f;
  for (let j = 0; j < tops.length; j++) {
    const x = tops[j] % W;
    const tongue = 0.64 + 0.22 * Math.sin(x * 0.52 + s * 3.4) + 0.16 * Math.sin(x * 0.19 - s * 1.7 + 2.1);
    heat[tops[j]] = BASE_HEAT * gust * tongue * (0.86 + 0.28 * Math.random());
  }
  for (let j = 0; j < holes.length; j++) heat[holes[j]] = 0;

  // sparks leave from the tops of the letters
  if (tops.length && Math.random() < 0.22 * gust * (1 + 2.5 * f.flare)) {
    const i = tops[(Math.random() * tops.length) | 0];
    f.sparks.push({ x: (i % W) + Math.random(), y: Math.floor(i / W) - 1, vx: (Math.random() - 0.5) * 0.5, vy: -(0.5 + Math.random() * 0.6), age: 0, life: 9 + Math.random() * 14, wob: Math.random() * 6 });
  }
  f.sparks = f.sparks.filter((p) => {
    p.age++;
    p.vy *= 0.97;
    p.x += p.vx + Math.sin(p.age * 0.6 + p.wob) * 0.18;
    p.y += p.vy;
    return p.age < p.life && p.y >= 0 && p.x >= 0 && p.x < W;
  });
}

function draw(f: Fire) {
  const { W, H, heat, px } = f;
  for (let y = 0, i = 0; y < H; y++) {
    const by = (y & 3) << 2;
    for (let x = 0; x < W; x++, i++) {
      const h = heat[i];
      if (h < 0.05) {
        px[i] = 0;
        continue;
      }
      // an ordered dither across the colour steps, as pixel art does
      const d = h + BAYER[by | (x & 3)] * 0.1;
      px[i] = LUT[Math.min(255, Math.max(0, ((d / LUT_MAX) * 255) | 0))];
    }
  }
  for (const s of f.sparks) {
    const x = s.x | 0;
    const y = s.y | 0;
    if (x >= 0 && x < W && y >= 0 && y < H) px[y * W + x] = SPARK[Math.min(4, ((s.age / s.life) * 5) | 0)];
  }
  f.ctx.putImageData(f.img!, 0, 0);
}

/* ---------- the clock: one for every name on fire ---------- */
const fires: Fire[] = [];
let raf = 0;
let last = 0;
let acc = 0;
let clock = 0;

function frame(now: number) {
  raf = 0;
  const live = fires.filter((f) => f.seen && f.img);
  if (!live.length || paused()) {
    last = 0;
    return;
  }
  acc += last ? Math.min(250, now - last) : STEP;
  last = now;
  let n = 0;
  while (acc >= STEP && n < 3) {
    acc -= STEP;
    n++;
    clock += STEP / 1000;
    for (const f of live) step(f, clock);
  }
  if (acc >= STEP) acc = 0;
  if (n) for (const f of live) draw(f);
  raf = requestAnimationFrame(frame);
}
function kick() {
  if (!raf && !still) raf = requestAnimationFrame(frame);
}

async function light(f: Fire) {
  if (!(await lay(f))) return;
  // already burning when it is first seen: a few seconds of fire, then the frame
  for (let i = 0; i < 48; i++) step(f, (clock += STEP / 1000));
  draw(f);
  kick();
}

document.querySelectorAll<HTMLElement>("[data-fire-name]").forEach((host) => {
  const canvas = host.querySelector<HTMLCanvasElement>(".fire-name-flames");
  const text = host.querySelector<HTMLElement>(".fire-name-text");
  const base = host.querySelector<HTMLElement>(".fire-name-base");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !text || !base || !ctx) return;
  const none = new Int32Array(0);
  const f: Fire = { host, text, base, canvas, ctx, W: 0, H: 0, cool: 0.1, heat: new Float32Array(0), tops: none, holes: none, img: null, px: new Uint32Array(0), sparks: [], seen: false, gen: 0, want: 0, flare: 0 };
  fires.push(f);
  if (host.matches("a")) {
    const stoke = (on: number) => () => ((f.want = on), kick());
    host.addEventListener("pointerenter", stoke(1));
    host.addEventListener("pointerleave", stoke(0));
    host.addEventListener("focus", stoke(1));
    host.addEventListener("blur", stoke(0));
  }
});

if (fires.length) {
  let queued = 0;
  const relight = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => fires.forEach(light));
  };
  const resize = new ResizeObserver(relight);
  const view = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const f = fires.find((x) => x.host === e.target);
        if (f) f.seen = e.isIntersecting;
      }
      kick();
    },
    { rootMargin: "160px 0px" },
  );
  for (const f of fires) {
    resize.observe(f.host);
    view.observe(f.host);
  }
  document.fonts?.ready.then(relight);
  document.addEventListener("cu:motion", kick);
}

export {};
