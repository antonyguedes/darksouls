/**
 * Fire transitions: the page burns away under the scroll.
 *
 * Hero → Prologue: the hero stays pinned over the prologue and burns from the bottom up; the holes open onto
 *   the forest already waiting underneath. The narration is held ([data-veiled]) until the page is gone.
 * Prologue → Stage 01: after "This is your fate.", the dark stage catches fire where the words burn and
 *   opens onto the Asylum (its scene is switched on just before, under the stage).
 *
 * The outgoing layer is cut by a CSS mask: 40 frames of a burn order (public/media/burn/<pattern>-mask.png).
 * The fire front is drawn on a pixel canvas from the same order (<pattern>-field.png), on the prologue art's
 * 480×270 grid: a white-hot core, flame, embers, a charred rim that eats into the page, a glow over what is
 * revealed, and sparks. Frame k burns every pixel whose order is above T(k), as in tools/burn_assets.py.
 * Still mode (?qa=1 / reduced motion): nothing here runs; the sections simply follow each other.
 */
const root = document.documentElement;
const still = root.dataset.qa === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const FW = 480;
const FH = 270;
const COLS = 8;
const ROWS = 5;
const LAST = COLS * ROWS - 1;
const T = (k: number) => 1.03 - (1.06 * k) / LAST;

type Gate = {
  layer: HTMLElement;
  pattern: "rise" | "spread";
  from: number;
  to: number;
  measure: () => [number, number];
  field: Float32Array | null;
  maskReady: boolean;
  k: number;
};

const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
const paused = () => root.hasAttribute("data-paused");

/* ---------- the fire front, colour by distance to it (u = order − threshold; u ≤ 0 is still there) ---------- */
const U_MIN = -0.095;
const U_MAX = 0.038;
const BANDS: [number, string, number, number][] = [
  // [upper u, colour, alpha at the lower edge, alpha at the upper edge]
  [-0.06, "#1a0d08", 0, 0.95], // char, fading into the page
  [-0.046, "#6e1708", 1, 1], // dying ember
  [-0.032, "#b8320f", 1, 1], // ember
  [-0.02, "#f0601a", 1, 1], // low flame
  [-0.008, "#ff9a2e", 1, 1], // flame
  [0, "#ffd36b", 1, 1], // core, page side
  [0.006, "#fff3c4", 1, 1], // white-hot edge
  [U_MAX, "#ff8a2c", 0.5, 0], // glow over what is revealed
];
const SPARK = ["#fff3c4", "#ffd36b", "#ff9a2e", "#f0601a", "#b8320f"].map(abgr);
const LUT_N = 1024;
const lutColor = new Uint32Array(LUT_N);
const lutAlpha = new Float32Array(LUT_N);
{
  let lo = U_MIN;
  let b = 0;
  for (let i = 0; i < LUT_N; i++) {
    const u = U_MIN + ((U_MAX - U_MIN) * (i + 0.5)) / LUT_N;
    while (b < BANDS.length - 1 && u > BANDS[b][0]) lo = BANDS[b++][0];
    const [hi, hex, a0, a1] = BANDS[b];
    lutColor[i] = abgr(hex);
    lutAlpha[i] = a0 + (a1 - a0) * Math.min(1, Math.max(0, (u - lo) / (hi - lo)));
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function abgr(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}

async function loadField(url: string): Promise<Float32Array> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = FW;
  c.height = FH;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, FW, FH).data;
  const f = new Float32Array(FW * FH);
  for (let i = 0; i < f.length; i++) f[i] = d[i * 4] / 255;
  return f;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function preload(gate: Gate) {
  const mask = new Image();
  mask.src = `${BASE}/media/burn/${gate.pattern}-mask.png`;
  mask.decode().then(
    () => {
      gate.maskReady = true;
      paint(gate);
    },
    () => {},
  );
  loadField(`${BASE}/media/burn/${gate.pattern}-field.png`).then(
    (f) => (gate.field = f),
    () => {},
  );
}

/** the frame box that covers the layer (16:9, centred, a hair larger so no frame edge shows) */
function cover(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const fw = Math.max(r.width, (r.height * 16) / 9) * 1.012;
  const fh = (fw * 9) / 16;
  return { r, fw, fh, ox: (r.width - fw) / 2, oy: (r.height - fh) / 2 };
}

/** cut the layer to frame k (or fade it, until its mask has loaded) */
function paint(g: Gate) {
  const s = g.layer.style;
  const clear = () => ["mask-image", "-webkit-mask-image"].forEach((p) => s.removeProperty(p));
  if (g.k >= LAST) {
    s.visibility = "hidden";
    return;
  }
  s.visibility = "";
  if (g.k <= 0) {
    clear();
    s.opacity = "";
    return;
  }
  if (!g.maskReady) {
    clear();
    s.opacity = String(1 - g.k / LAST);
    return;
  }
  s.opacity = "";
  const { fw, fh, ox, oy } = cover(g.layer);
  const col = g.k % COLS;
  const row = Math.floor(g.k / COLS);
  const url = `url("${BASE}/media/burn/${g.pattern}-mask.png")`;
  const size = `${fw * COLS}px ${fh * ROWS}px`;
  const pos = `${ox - col * fw}px ${oy - row * fh}px`;
  for (const pre of ["", "-webkit-"]) {
    s.setProperty(`${pre}mask-image`, url);
    s.setProperty(`${pre}mask-size`, size);
    s.setProperty(`${pre}mask-position`, pos);
    s.setProperty(`${pre}mask-repeat`, "no-repeat");
  }
}

/* ---------- the canvas: one, shared, shown only while something burns ---------- */
const canvas = document.createElement("canvas");
canvas.className = "burn-fire";
canvas.width = FW;
canvas.height = FH;
canvas.setAttribute("aria-hidden", "true");
const ctx = canvas.getContext("2d")!;
const frame = ctx.createImageData(FW, FH);
const px = new Uint32Array(frame.data.buffer);
const front = new Int32Array(FW * FH);

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number };
let sparks: Spark[] = [];
let running = false;
let last = 0;
let lastK = -1;

function render(g: Gate | null, time: number, dt: number) {
  px.fill(0);
  const t = time / 1000;
  const calm = paused();
  let n = 0;
  if (g && g.field && g.k > 0 && g.k < LAST) {
    const F = g.field;
    const th = T(g.k);
    for (let y = 0, i = 0; y < FH; y++) {
      for (let x = 0; x < FW; x++, i++) {
        let u = F[i] - th;
        if (u < U_MIN || u > U_MAX) continue;
        if (u > -0.006 && u <= 0.006) front[n++] = i;
        // the flames shiver; the edge itself stays where the mask cut it
        if (u < -0.008 && !calm) u += 0.007 * Math.sin(t * 10 + F[i] * 90 + (x & 7) * 0.7);
        if (u < U_MIN) continue;
        const li = Math.min(LUT_N - 1, ((u - U_MIN) / (U_MAX - U_MIN)) * LUT_N) | 0;
        const a = lutAlpha[li];
        if (a >= 1 || a > BAYER[(x & 3) | ((y & 3) << 2)]) px[i] = lutColor[li];
      }
    }
  }
  // sparks lift off the burning edge
  if (!calm && n > 0) {
    const burst = lastK >= 0 && g ? Math.min(24, Math.abs(g.k - lastK) * 6) : 0;
    const spawn = Math.min(8, n / 350) * Math.min(2, dt * 60) + burst;
    for (let s = 0; s < spawn && sparks.length < 260; s++) {
      const i = front[(Math.random() * n) | 0];
      sparks.push({ x: (i % FW) + Math.random(), y: Math.floor(i / FW) + Math.random(), vx: (Math.random() - 0.5) * 16, vy: -(16 + Math.random() * 46), age: 0, life: 0.45 + Math.random() * 1.1 });
    }
  }
  if (g) lastK = g.k;
  if (!calm) {
    sparks = sparks.filter((p) => (p.age += dt) < p.life);
    for (const p of sparks) {
      p.vy *= 0.986;
      p.vx += Math.sin(p.age * 7 + p.x) * 0.5;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  for (const p of sparks) {
    const x = p.x | 0;
    const y = p.y | 0;
    if (x >= 0 && x < FW && y >= 0 && y < FH) px[y * FW + x] = SPARK[Math.min(4, ((p.age / p.life) * 5) | 0)];
  }
  ctx.putImageData(frame, 0, 0);
}

/* ---------- the gates ---------- */
const gates: Gate[] = [];
let heroGate: Gate | null = null;
let endGate: Gate | null = null;
const intro = document.querySelector<HTMLElement>("[data-intro]");

function active() {
  return gates.find((g) => g.k > 0 && g.k < LAST) ?? null;
}

function place(g: Gate) {
  const { r, fw, fh, ox, oy } = cover(g.layer);
  const s = canvas.style;
  s.left = `${r.left + ox}px`;
  s.top = `${r.top + oy}px`;
  s.width = `${fw}px`;
  s.height = `${fh}px`;
}

function loop(time: number) {
  const g = active();
  const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
  last = time;
  if (g) place(g);
  render(g, time, dt);
  canvas.hidden = !g && sparks.length === 0;
  if (canvas.hidden) {
    running = false;
    last = 0;
    lastK = -1;
    return;
  }
  requestAnimationFrame(loop);
}
function wake() {
  if (running) return;
  running = true;
  canvas.hidden = false;
  requestAnimationFrame(loop);
}

let veiled: boolean | null = null;
function veil() {
  if (!intro) return;
  // held while the hero still covers it, and once the end has half burned
  const v = (heroGate ? heroGate.k < LAST : false) || (endGate ? endGate.k >= LAST / 2 : false);
  if (v === veiled) return;
  veiled = v;
  intro.toggleAttribute("data-veiled", v);
}

function update() {
  const y = window.scrollY;
  for (const g of gates) {
    const q = Math.min(1, Math.max(0, (y - g.from) / Math.max(1, g.to - g.from)));
    const k = Math.round(q * LAST);
    if (k !== g.k) {
      g.k = k;
      paint(g);
    }
  }
  veil();
  if (active()) wake();
}

function measure() {
  for (const g of gates) [g.from, g.to] = g.measure();
  for (const g of gates) paint(g); // the frame box follows the layer's size
  update();
}

if (!still && intro) {
  const hero = document.querySelector<HTMLElement>("[data-burn-hero]");
  const heroEnd = document.querySelector<HTMLElement>("[data-chapter-mark]");
  const stage = intro.querySelector<HTMLElement>(".intro-stage");
  const endFrom = document.querySelector<HTMLElement>("[data-burn-from]");
  const endTo = document.querySelector<HTMLElement>("[data-burn-to]");
  const blank = (layer: HTMLElement, pattern: Gate["pattern"], m: () => [number, number]): Gate => ({ layer, pattern, from: 0, to: 1, measure: m, field: null, maskReady: false, k: 0 });

  if (hero && heroEnd) gates.push((heroGate = blank(hero, "rise", () => [window.innerHeight * 0.03, docTop(heroEnd)])));
  if (stage && endFrom && endTo) gates.push((endGate = blank(stage, "spread", () => [docTop(endFrom), docTop(endTo)])));
  if (gates.length) {
    document.body.append(canvas);
    canvas.hidden = true;
    preload(gates[0]);
    const later = () => gates.slice(1).forEach(preload);
    if ("requestIdleCallback" in window) requestIdleCallback(later, { timeout: 4000 });
    else setTimeout(later, 2500);

    let queued = false;
    const schedule = (fn: () => void) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        fn();
      });
    };
    window.addEventListener("scroll", () => schedule(update), { passive: true });
    new ResizeObserver(() => schedule(measure)).observe(document.body);
    document.fonts?.ready.then(measure);
    measure();

    // "Begin the journey": the fire takes its time instead of a jump
    document.querySelectorAll<HTMLAnchorElement>('[data-burn-hero] a[href="#prologo"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const lenis = (window as unknown as { __lenis?: { scrollTo(t: number, o: object): void } }).__lenis;
        if (!lenis || !heroEnd) return;
        e.preventDefault();
        e.stopPropagation();
        lenis.scrollTo(docTop(heroEnd), { duration: 2.6, easing: (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2) });
      }),
    );
  }
}

export {};
