import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** still: every artwork sits in its own panel (no fixed layers, no scrub, no autoplay) */
const still = root.dataset.qa === "1" || reduced;
const paused = () => root.hasAttribute("data-paused");
const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;

const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
const mediaOf = (el: Element) => el.querySelector<HTMLElement>("[data-scene-media]")!;

/* ---------- Arming: the artworks only load when their scene gets close ---------- */
const gifSrc = (img: HTMLImageElement) =>
  reduced || paused() || img.hasAttribute("data-hold-still") ? img.dataset.still! : img.dataset.anim!;

function arm(el: HTMLElement) {
  const media = mediaOf(el);
  if (!media || media.hasAttribute("data-armed")) return;
  media.setAttribute("data-armed", "");
  // <source> before <img>: the picture picks its candidate once the img gets its own srcset
  media.querySelectorAll<HTMLSourceElement | HTMLImageElement>("[data-srcset]").forEach((n) => (n.srcset = n.dataset.srcset!));
  media.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((img) => (img.src = img.dataset.src!));
  media.querySelectorAll<HTMLImageElement>("img[data-anim]").forEach((img) => {
    img.setAttribute("data-armed", "");
    img.src = gifSrc(img);
  });
  // clips: a frame right away; the <video> itself only exists once armed, and never in still mode
  media.querySelectorAll<HTMLImageElement>("img[data-poster]").forEach((img) => (img.src = still ? img.dataset.still! : img.dataset.poster!));
  if (!still) media.querySelectorAll<HTMLTemplateElement>("template[data-video]").forEach((tpl) => tpl.replaceWith(tpl.content.cloneNode(true)));
}

const near = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      arm(e.target as HTMLElement);
      near.unobserve(e.target);
    }),
  { rootMargin: still ? "100% 0px 100% 0px" : "120% 0px 180% 0px" },
);
scenes.forEach((s) => near.observe(s));

/* ---------- Tales started by script (secret scenes, the verdict) ---------- */
function hush(el: HTMLElement | null) {
  if (!el) return;
  el.classList.add("tale-reset");
  el.removeAttribute("data-in");
  void el.offsetWidth;
  el.classList.remove("tale-reset");
}
function tell(el: HTMLElement | null) {
  if (!el) return;
  hush(el);
  el.setAttribute("data-in", "");
}

/* ---------- HUD: breadcrumb, journey map, language links ---------- */
const crumbChapter = document.querySelector<HTMLElement>("[data-crumb-chapter]");
const crumbChapterLink = document.querySelector<HTMLAnchorElement>("[data-crumb-chapter-link]");
const crumbPlace = document.querySelector<HTMLElement>("[data-crumb-place]");
const crumbSecret = document.querySelector<HTMLElement>("[data-crumb-secret]");
const langLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-lang-link]")];
const mapLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-map-scene]")];
const mapToggle = document.querySelector<HTMLButtonElement>("[data-map-toggle]");
const map = document.querySelector<HTMLElement>("[data-map]");

const replay = (el: HTMLElement) => {
  el.style.animation = "none";
  void el.offsetWidth;
  el.style.animation = "";
};
function setText(li: HTMLElement | null, target: HTMLElement | null | undefined, text: string | null) {
  if (!li || !target) return;
  li.hidden = !text;
  if (text && target.textContent !== text) {
    target.textContent = text;
    replay(target);
  }
}

type Where = { chapter: string | null; label: string | null; place: string | null; anchor: string | null; scene: string | null };
const nowhere: Where = { chapter: null, label: null, place: null, anchor: null, scene: null };
let where: Where = nowhere;

function showWhere(w: Where, secret: string | null = null) {
  if (crumbChapterLink && w.chapter) crumbChapterLink.href = `#${w.chapter}`;
  setText(crumbChapter, crumbChapterLink, w.label);
  setText(crumbPlace, crumbPlace?.querySelector("span"), w.place);
  setText(crumbSecret, crumbSecret?.querySelector("span"), secret);
  langLinks.forEach((a) => (a.href = a.dataset.langLink! + (w.anchor ? `#${w.anchor}` : "")));
  mapLinks.forEach((a) => (a.dataset.mapScene === w.scene ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
}

const setMap = (open: boolean) => {
  if (!map || !mapToggle) return;
  map.hidden = !open;
  mapToggle.setAttribute("aria-expanded", String(open));
};
mapToggle?.addEventListener("click", () => setMap(!!map?.hidden));
map?.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a")) setMap(false);
});
document.addEventListener("pointerdown", (e) => {
  if (map && !map.hidden && !(e.target as Element).closest(".hud-left")) setMap(false);
});

/* ---------- Which scene is on stage: the one under the swap line ----------
 * Zones start at each chapter (its dark title card: the swap happens while the fog covers the
 * screen), at each scene and at the finale. Position-based, so jumps from the map are exact. */
type Zone = Where & { start: number; el: HTMLElement | null };
let zones: Zone[] = [];
let current: HTMLElement | null = null;
let secretOpen = false;

function play(media: HTMLElement) {
  const video = media.querySelector<HTMLVideoElement>("video");
  if (!video || still || paused()) return;
  if (video.hasAttribute("data-once") && video.ended) return;
  video.play().catch(() => {});
}

function activate(next: HTMLElement | null) {
  if (current) {
    current.removeAttribute("data-active");
    const m = mediaOf(current);
    m.removeAttribute("data-active");
    m.querySelector("video")?.pause();
  }
  current = next;
  if (!next) return;
  arm(next);
  next.setAttribute("data-active", "");
  const m = mediaOf(next);
  m.setAttribute("data-active", "");
  play(m);
  // preload the hidden passage behind this scene
  const id = next.querySelector<HTMLElement>("[data-secret-open]")?.dataset.secretOpen;
  if (id) document.querySelectorAll<HTMLElement>(`[data-secret="${id}"] [data-secret-scene]`).forEach(arm);
}

const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
// the swap line: mid-screen on desktop; lower on phones, where banners sit near the top of their scene
const LINE = () => (window.innerWidth < 768 ? 0.58 : 0.5);

function update() {
  if (secretOpen) return;
  const line = window.scrollY + window.innerHeight * LINE();
  let zone: Zone | null = null;
  for (const z of zones) {
    if (z.start > line) break;
    zone = z;
  }
  const next = zone?.el ?? null;
  if (next !== current) activate(next);
  where = zone ?? nowhere;
  showWhere(where);
}

// the fire transitions move two starts: the prologue begins once the hero has burned away, and its first
// stage switches on under the stage just before it burns; a mark counts when it reaches the top of the screen
const startOf = (el: HTMLElement, mark: HTMLElement | null) => (mark && !still ? docTop(mark) + window.innerHeight * LINE() : docTop(el));

function measure() {
  const marks: Zone[] = [];
  document.querySelectorAll<HTMLElement>("[data-act]").forEach((act) => {
    const chapter = act.dataset.chapter ?? null;
    const label = act.dataset.chapterLabel ?? null;
    marks.push({ start: startOf(act, act.querySelector("[data-chapter-mark]")), el: null, chapter, label, place: null, anchor: chapter, scene: null });
    act.querySelectorAll<HTMLElement>("[data-scene]").forEach((s) =>
      marks.push({
        start: startOf(s, document.querySelector(`[data-scene-mark="${s.id}"]`)),
        el: s,
        chapter,
        label,
        place: s.dataset.crumb ?? null,
        anchor: s.id,
        scene: s.id,
      }),
    );
  });
  const fin = document.querySelector<HTMLElement>("[data-finale]");
  if (fin) {
    const anchor = fin.querySelector("[id]")?.id ?? null;
    marks.push({ start: docTop(fin), el: null, chapter: fin.dataset.chapter ?? null, label: fin.dataset.chapterLabel ?? null, place: fin.dataset.crumb ?? null, anchor, scene: anchor });
  }
  zones = marks.sort((a, b) => a.start - b.start);
  update();
}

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
ScrollTrigger.addEventListener("refresh", measure);
document.fonts?.ready.then(measure);
measure();

// The pause button swaps the GIFs itself; the clip on stage follows it here.
document.addEventListener("cu:motion", () => {
  if (!current) return;
  const m = mediaOf(current);
  if (paused()) m.querySelector("video")?.pause();
  else play(m);
});

/* ---------- Secrets: a spot on the art opens a passage that plays by itself, then brings you back ---------- */
type Run = { abort: boolean; skip: boolean };
type Open = { dlg: HTMLElement; spot: HTMLButtonElement; scene: HTMLElement; theme: string; parts: HTMLElement[]; run: Run };
let open: Open | null = null;

const center = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
const reach = () => Math.hypot(window.innerWidth, window.innerHeight);

function wait(ms: number, run: Run) {
  return new Promise<void>((resolve) => {
    let left = ms;
    let last = performance.now();
    const tick = (now: number) => {
      if (!paused()) left -= now - last;
      last = now;
      if (run.abort || run.skip || left <= 0) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function flashAt(x: number, y: number) {
  const f = document.createElement("div");
  f.className = "secret-flash";
  f.style.background = `radial-gradient(circle at ${x}px ${y}px, #fff 0%, #eef5ff 32%, rgb(226 238 255 / 0) 68%)`;
  f.style.transformOrigin = `${x}px ${y}px`;
  document.body.appendChild(f);
  return f;
}

function show(o: Open, i: number) {
  o.parts.forEach((p, j) => {
    const on = j === i;
    const was = p.hasAttribute("data-current");
    p.toggleAttribute("data-current", on);
    p.setAttribute("aria-hidden", String(!on));
    p.inert = !on;
    const m = mediaOf(p);
    if (on) m.setAttribute("data-active", "");
    else {
      m.removeAttribute("data-active");
      hush(p.querySelector<HTMLElement>("[data-tale]"));
      if (was) {
        p.setAttribute("data-leaving", "");
        window.setTimeout(() => p.removeAttribute("data-leaving"), 1200);
      }
    }
  });
  showWhere(where, o.parts[i].dataset.crumb ?? null);
}

async function enter(o: Open) {
  const { dlg, spot, scene, theme } = o;
  const { x, y } = center(spot);
  if (still) {
    dlg.hidden = false;
    return;
  }
  if (theme === "wall") {
    // the wall gives way where you struck it
    dlg.hidden = false;
    await dlg.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${reach()}px at ${x}px ${y}px)` }], {
      duration: 1150,
      easing: "cubic-bezier(.65,0,.35,1)",
    }).finished;
  } else if (theme === "painting") {
    // the painting pulls you in
    const media = mediaOf(scene);
    media.style.transformOrigin = `${x}px ${y}px`;
    const zoom = media.animate([{ transform: "scale(1)", filter: "blur(0px)" }, { transform: "scale(3.4)", filter: "blur(6px)" }], {
      duration: 1350,
      easing: "cubic-bezier(.55,0,.85,.35)",
      fill: "forwards",
    });
    dlg.style.opacity = "0";
    dlg.hidden = false;
    await dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 750, delay: 650, easing: "ease-out", fill: "forwards" }).finished;
    dlg.style.opacity = "";
    dlg.getAnimations().forEach((a) => a.cancel());
    zoom.cancel();
    media.style.transformOrigin = "";
  } else {
    // the light swallows you, and you wake up somewhere else in time
    const f = flashAt(x, y);
    await f.animate([{ opacity: 0, transform: "scale(.15)" }, { opacity: 1, transform: "scale(2.8)" }], { duration: 950, easing: "ease-in", fill: "forwards" }).finished;
    dlg.hidden = false;
    await f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: "ease-out", fill: "forwards" }).finished;
    f.remove();
  }
}

async function leave(o: Open) {
  const { dlg, spot, scene, theme } = o;
  const { x, y } = center(spot);
  if (still) {
    dlg.hidden = true;
    return;
  }
  if (theme === "wall") {
    await dlg.animate([{ clipPath: `circle(${reach()}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)` }], {
      duration: 950,
      easing: "cubic-bezier(.65,0,.35,1)",
      fill: "forwards",
    }).finished;
    dlg.hidden = true;
  } else if (theme === "painting") {
    // and lets you fall back out of it
    const media = mediaOf(scene);
    media.style.transformOrigin = `${x}px ${y}px`;
    const back = media.animate([{ transform: "scale(3.4)", filter: "blur(6px)" }, { transform: "scale(1)", filter: "blur(0px)" }], {
      duration: 1400,
      easing: "cubic-bezier(.16,1,.3,1)",
    });
    await dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in", fill: "forwards" }).finished;
    dlg.hidden = true;
    await back.finished;
    media.style.transformOrigin = "";
  } else {
    const f = flashAt(x, y);
    await f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease-in", fill: "forwards" }).finished;
    dlg.hidden = true;
    await f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }).finished;
    f.remove();
  }
  dlg.getAnimations().forEach((a) => a.cancel());
}

async function sequence(o: Open) {
  const bars = [...o.dlg.querySelectorAll<HTMLElement>(".secret-progress span")];
  for (let i = 0; i < o.parts.length; i++) {
    if (o.run.abort) return;
    if (i > 0) show(o, i);
    const tale = o.parts[i].querySelector<HTMLElement>("[data-tale]");
    tell(tale);
    const words = tale?.querySelectorAll(".tale-w").length ?? 40;
    const ms = (Number(tale?.dataset.taleMs) || 4000) + Math.max(3000, words * 190);
    bars.forEach((b, j) => {
      b.toggleAttribute("data-done", j < i);
      b.removeAttribute("data-run");
    });
    if (bars[i]) {
      bars[i].style.setProperty("--dur", `${ms}ms`);
      void bars[i].offsetWidth;
      bars[i].setAttribute("data-run", "");
    }
    await wait(ms, o.run);
    o.run.skip = false;
  }
}

async function openSecret(spot: HTMLButtonElement) {
  if (open) return;
  const dlg = document.querySelector<HTMLElement>(`[data-secret="${spot.dataset.secretOpen}"]`);
  const scene = spot.closest<HTMLElement>("[data-scene]");
  if (!dlg || !scene) return;
  const parts = [...dlg.querySelectorAll<HTMLElement>("[data-secret-scene]")];
  parts.forEach(arm);
  const o: Open = { dlg, spot, scene, theme: spot.dataset.theme ?? "wall", parts, run: { abort: false, skip: false } };
  open = o;
  secretOpen = true;
  setMap(false);
  root.classList.add("secret-open");
  lenis()?.stop();
  if (dlg.parentElement !== document.body) document.body.appendChild(dlg); // so the page behind can go inert
  const main = document.querySelector("main");
  if (main) main.inert = true;
  show(o, 0);
  await enter(o);
  dlg.querySelector<HTMLButtonElement>("[data-secret-close]")?.focus({ preventScroll: true });
  await sequence(o);
  if (open === o) closeSecret();
}

async function closeSecret() {
  const o = open;
  if (!o) return;
  o.run.abort = true;
  open = null;
  await leave(o);
  o.parts.forEach((p) => {
    p.removeAttribute("data-current");
    p.removeAttribute("data-leaving");
    mediaOf(p).removeAttribute("data-active");
    hush(p.querySelector<HTMLElement>("[data-tale]"));
  });
  o.dlg.querySelectorAll<HTMLElement>(".secret-progress span").forEach((b) => {
    b.removeAttribute("data-run");
    b.removeAttribute("data-done");
  });
  const main = document.querySelector("main");
  if (main) main.inert = false;
  root.classList.remove("secret-open");
  lenis()?.start();
  secretOpen = false;
  showWhere(where);
  o.spot.focus({ preventScroll: true });
}

document.querySelectorAll<HTMLButtonElement>("[data-secret-open]").forEach((spot) => spot.addEventListener("click", () => openSecret(spot)));
document.querySelectorAll<HTMLElement>("[data-secret]").forEach((dlg) => {
  dlg.querySelector("[data-secret-close]")?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeSecret();
  });
  // tap anywhere to move on
  dlg.addEventListener("click", (e) => {
    if (open && !(e.target as Element).closest("button, a")) open.run.skip = true;
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (open) closeSecret();
    else if (map && !map.hidden) {
      setMap(false);
      mapToggle?.focus();
    }
  } else if (open && e.key === "ArrowRight") {
    open.run.skip = true;
  }
});

/* ---------- Fog gates: the last scene of the chapter walks into the fog ---------- */
if (!still) {
  document.querySelectorAll<HTMLElement>("[data-fog]").forEach((gate) => {
    const before = gate.previousElementSibling?.querySelectorAll<HTMLElement>("[data-scene]");
    const last = before?.length ? mediaOf(before[before.length - 1]) : null;
    const [a, b] = gate.querySelectorAll<HTMLElement>("[data-fog-layer]");
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: gate, start: "top bottom", end: "bottom top", scrub: 0.8 },
    });
    if (a) tl.fromTo(a, { xPercent: -8 }, { xPercent: 6, duration: 1 }, 0);
    if (b) tl.fromTo(b, { xPercent: 5 }, { xPercent: -9, duration: 1 }, 0);
    if (last) tl.fromTo(last, { scale: 1 }, { scale: 1.16, duration: 0.55, ease: "power1.in" }, 0);
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- Finale: link the fire, or let it fade ---------- */
const finale = document.querySelector<HTMLElement>("[data-finale]");
if (finale) {
  const buttons = finale.querySelectorAll<HTMLButtonElement>("[data-choice]");
  const results = finale.querySelectorAll<HTMLElement>("[data-result]");
  const restart = finale.querySelector<HTMLAnchorElement>("[data-restart]");
  const bonfire = finale.querySelector<HTMLImageElement>("[data-bonfire]");

  const setBonfire = (lit: boolean) => {
    if (!bonfire) return;
    bonfire.toggleAttribute("data-hold-still", !lit);
    const want = lit && !paused() && !reduced ? bonfire.dataset.anim! : bonfire.dataset.still!;
    if (bonfire.getAttribute("src") !== want) bonfire.setAttribute("src", want);
  };

  const choose = (choice: "fire" | "dark" | "none") => {
    finale.dataset.ending = choice;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.choice === choice)));
    results.forEach((r) => {
      const on = r.dataset.result === choice;
      r.hidden = !on;
      if (on) tell(r.querySelector<HTMLElement>("[data-tale]"));
      else hush(r.querySelector<HTMLElement>("[data-tale]"));
    });
    if (restart) restart.hidden = choice === "none";
    setBonfire(choice !== "dark");
  };

  const verdict = finale.querySelector<HTMLElement>("[aria-live]");
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      choose(b.dataset.choice as "fire" | "dark");
      const r = verdict?.getBoundingClientRect();
      if (r && r.bottom > window.innerHeight - 24) verdict!.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "end" });
    }),
  );
  // New Game+: the page scrolls back to the start; the flame is reset once the epilogue is out of view.
  restart?.addEventListener("click", () => window.setTimeout(() => choose("none"), 1600));
}
