"use client";

import { useEffect, useRef } from "react";
import { cn } from "./_lib/cn";
import { isStill } from "./_lib/mode";

type Props = {
  /** particles per 100k px² (default 6 → ~80 on a 1440×900 hero) */
  density?: number;
  color?: string;
  /** max radius in px (default 1.6) */
  size?: number;
  /** upward drift speed in px/s (default 10) */
  speed?: number;
  /** "square" draws crisp pixel motes (snapped to the pixel grid) to sit with pixel art. */
  shape?: "circle" | "square";
  className?: string;
};

/** Floating dust in a light beam. Canvas, DPR-aware, pauses offscreen, static in still mode. */
export function AmbientParticleDust({ density = 6, color = "255 244 220", size = 1.6, speed = 10, shape = "circle", className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = isStill();
    type P = { x: number; y: number; r: number; a: number; tw: number; ph: number; vx: number };
    let ps: P[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const seed = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const n = Math.round(((w * h) / 100_000) * density);
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.3 + Math.random() * size,
        a: 0.15 + Math.random() * 0.55,
        tw: 0.4 + Math.random() * 1.2,
        ph: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 4,
      }));
    };

    const paint = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const alpha = p.a * (0.6 + 0.4 * Math.sin(t / 1000 * p.tw + p.ph));
        ctx.fillStyle = `rgb(${color} / ${alpha.toFixed(3)})`;
        if (shape === "square") {
          const s = Math.max(1, Math.round(p.r * 2));
          ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (visible) {
        for (const p of ps) {
          p.y -= speed * dt * (0.4 + p.r / size);
          p.x += p.vx * dt + Math.sin(t / 2000 + p.ph) * 0.08;
          if (p.y < -4) {
            p.y = h + 4;
            p.x = Math.random() * w;
          }
        }
        paint(t);
      }
      raf = requestAnimationFrame(loop);
    };

    seed();
    const ro = new ResizeObserver(() => {
      seed();
      if (still) paint(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    if (still) paint(0);
    else raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [density, color, size, speed, shape]);

  return <canvas ref={ref} aria-hidden data-particles="" className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}
