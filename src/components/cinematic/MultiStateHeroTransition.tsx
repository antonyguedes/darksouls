"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "./_lib/cn";
import { gsap, ScrollTrigger, useGSAP } from "./_lib/gsap";
import { isStill } from "./_lib/mode";

/** One keyframe of a layer, in DESIGN pixels of the source frame (Figma Screen 01, 02, ...). */
export type LayerState = {
  x: number;
  y: number;
  w?: number;
  h?: number;
  opacity?: number;
  scale?: number;
  rotate?: number;
  radius?: number;
  blur?: number;
};

export type StageLayer = {
  id: string;
  /** one entry per screen; missing trailing states repeat the last one */
  states: LayerState[];
  content: ReactNode;
  className?: string;
};

type Props = {
  /** design frame of the prototype (default 1440×810, the Grigoletto size) */
  frame?: { w: number; h: number };
  layers: StageLayer[];
  /** scroll = pinned & scrubbed · auto = plays itself · click = prev/next controls */
  mode?: "scroll" | "auto" | "click";
  /** scroll mode: viewport heights of scroll per transition (default 1) */
  perState?: number;
  /** auto mode: seconds each screen holds (default 2.2) */
  hold?: number;
  /** auto/click: seconds per transition (default 1.2) */
  duration?: number;
  /** GSAP ease (Smart Animate "ease in and out" ≈ power3.inOut; "gentle" ≈ power2.out) */
  ease?: string;
  /** how the frame fits the viewport (default contain on desktop) */
  fit?: "contain" | "cover" | "width";
  /** state rendered in still mode (?qa=1 / reduced motion) */
  stillState?: number;
  /** names of the screens (click-mode dots / aria) */
  labels?: string[];
  /** stacked layout for < 768px; when omitted the stage scales down */
  mobile?: ReactNode;
  background?: string;
  className?: string;
};

const toVars = (s: LayerState, prev?: LayerState): gsap.TweenVars => ({
  left: s.x,
  top: s.y,
  width: s.w ?? prev?.w,
  height: s.h ?? prev?.h,
  opacity: s.opacity ?? 1,
  scale: s.scale ?? 1,
  rotation: s.rotate ?? 0,
  borderRadius: s.radius ?? prev?.radius ?? 0,
  filter: `blur(${s.blur ?? 0}px)`,
});

/**
 * Figma Smart-Animate → web. Each layer is absolutely placed on a design-size stage that scales
 * to the viewport; GSAP tweens every layer between its states (Screen 01 → 02 → 03...).
 * Feed it the keyframe tables extracted into catalog/figma-templates.yaml.
 */
export function MultiStateHeroTransition({
  frame = { w: 1440, h: 810 },
  layers,
  mode = "scroll",
  perState = 1,
  hold = 2.2,
  duration = 1.2,
  ease = "power3.inOut",
  fit = "contain",
  stillState = 0,
  labels,
  mobile,
  background = "var(--bg)",
  className,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [current, setCurrent] = useState(0);
  const n = Math.max(...layers.map((l) => l.states.length));

  // scale the design frame to the viewport
  useEffect(() => {
    const vp = viewportRef.current;
    const stage = stageRef.current;
    if (!vp || !stage) return;
    const apply = () => {
      const sx = vp.clientWidth / frame.w;
      const sy = vp.clientHeight / frame.h;
      const s = fit === "cover" ? Math.max(sx, sy) : fit === "width" ? sx : Math.min(sx, sy);
      stage.style.setProperty("--s", String(s));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [frame.w, frame.h, fit]);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      const els = layers.map((l) => stage.querySelector<HTMLElement>(`[data-layer="${l.id}"]`));
      const still = isStill();
      const at = (layer: StageLayer, i: number) => layer.states[Math.min(i, layer.states.length - 1)];

      if (still) {
        layers.forEach((l, li) => els[li] && gsap.set(els[li], toVars(at(l, stillState))));
        return;
      }
      const tl = gsap.timeline({ paused: true, defaults: { ease, duration: 1 } });
      for (let s = 1; s < n; s++) {
        tl.addLabel(`s${s - 1}`, s - 1);
        layers.forEach((l, li) => {
          const el = els[li];
          if (el) tl.to(el, toVars(at(l, s), at(l, s - 1)), s - 1);
        });
      }
      tl.addLabel(`s${n - 1}`, n - 1);
      tlRef.current = tl;

      if (mode === "scroll" && n > 1) {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${(n - 1) * perState * window.innerHeight}`,
          pin: viewportRef.current,
          scrub: 0.8,
          animation: tl,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.7 }, ease: "power1.inOut" },
          onUpdate: (self) => setCurrent(Math.round(self.progress * (n - 1))),
          invalidateOnRefresh: true,
        });
      } else if (mode === "auto" && n > 1) {
        const auto = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: hold, delay: hold });
        for (let s = 1; s < n; s++) {
          auto.add(tl.tweenFromTo(`s${s - 1}`, `s${s}`, { duration, ease: "none" }), s === 1 ? 0 : `+=${hold}`);
        }
        return () => auto.kill();
      }
    },
    { scope: sectionRef, dependencies: [layers, mode, n, perState, hold, duration, ease, stillState] },
  );

  const goTo = (i: number) => {
    const tl = tlRef.current;
    const target = (i + n) % n;
    if (!tl) return setCurrent(target);
    tl.tweenTo(`s${target}`, { duration: duration * Math.max(1, Math.abs(target - current) * 0.6), ease: "none" });
    setCurrent(target);
  };

  return (
    <section ref={sectionRef} className={cn("relative w-full", className)} style={{ background }} aria-roledescription="animated scene">
      <div ref={viewportRef} data-stateful="" className={cn("relative h-[100svh] w-full overflow-clip", mobile ? "max-md:hidden" : undefined)}>
        <div
          ref={stageRef}
          className="absolute left-1/2 top-1/2"
          style={
            {
              width: frame.w,
              height: frame.h,
              transform: "translate(-50%, -50%) scale(var(--s, 1))",
              transformOrigin: "50% 50%",
            } as CSSProperties
          }
        >
          {layers.map((l) => {
            const s = l.states[0];
            return (
              <div
                key={l.id}
                data-layer={l.id}
                className={cn("absolute", l.className)}
                style={{
                  left: s.x,
                  top: s.y,
                  width: s.w,
                  height: s.h,
                  opacity: s.opacity ?? 1,
                  transform: `scale(${s.scale ?? 1}) rotate(${s.rotate ?? 0}deg)`,
                  borderRadius: s.radius,
                  filter: s.blur ? `blur(${s.blur}px)` : undefined,
                }}
              >
                {l.content}
              </div>
            );
          })}
        </div>
        {mode === "click" && n > 1 && (
          <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center gap-3">
            <button type="button" onClick={() => goTo(current - 1)} className="glass grid size-11 place-items-center rounded-full" aria-label="Previous">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={labels?.[i] ?? `Screen ${i + 1}`}
                aria-current={i === current}
                className="grid h-11 place-items-center px-1"
              >
                <span className={cn("block h-1.5 rounded-full bg-fg transition-all duration-500", i === current ? "w-8 opacity-100" : "w-1.5 opacity-40")} />
              </button>
            ))}
            <button type="button" onClick={() => goTo(current + 1)} className="glass grid size-11 place-items-center rounded-full" aria-label="Next">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {mobile ? <div className="md:hidden">{mobile}</div> : null}
    </section>
  );
}
