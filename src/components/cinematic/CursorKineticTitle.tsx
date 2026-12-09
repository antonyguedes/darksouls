"use client";

import { type ElementType, useEffect, useRef } from "react";
import { cn } from "./_lib/cn";
import { isStill } from "./_lib/mode";

type Props = {
  text: string;
  as?: ElementType;
  /** influence radius in px (default 240) */
  radius?: number;
  /** max lift in px (default 16) */
  lift?: number;
  /** max skew in deg (default 8) */
  skew?: number;
  /** max scale (default 1.1) */
  scale?: number;
  /** variable-font weight range [rest, hover], e.g. [300, 800] — only if the font is variable */
  weight?: [number, number];
  className?: string;
};

/**
 * Giant kinetic name/statement: letters lift, skew and swell near the cursor.
 * Desktop only; touch and still mode get the static title.
 */
export function CursorKineticTitle({ text, as: Tag = "h1", radius = 240, lift = 16, skew = 8, scale = 1.1, weight, className }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || isStill() || window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    const chars = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-ch]"));
    const cur = chars.map(() => ({ f: 0, dir: 0 }));
    const tgt = chars.map(() => ({ f: 0, dir: 0 }));
    let centers: { x: number; y: number }[] = [];
    let raf = 0;
    let active = false;

    const measure = () => {
      centers = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    const onMove = (e: PointerEvent) => {
      if (!centers.length) measure();
      chars.forEach((_, i) => {
        const dx = e.clientX - centers[i].x;
        const dy = e.clientY - centers[i].y;
        const d = Math.hypot(dx, dy);
        const f = Math.max(0, 1 - d / radius);
        tgt[i].f = f * f;
        tgt[i].dir = Math.sign(dx) || 0;
      });
      if (!active) {
        active = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => tgt.forEach((t) => (t.f = 0));
    const loop = () => {
      let moving = false;
      chars.forEach((c, i) => {
        cur[i].f += (tgt[i].f - cur[i].f) * 0.14;
        cur[i].dir += (tgt[i].dir - cur[i].dir) * 0.14;
        if (Math.abs(tgt[i].f - cur[i].f) > 0.001) moving = true;
        const f = cur[i].f;
        c.style.transform = `translate3d(0, ${(-lift * f).toFixed(2)}px, 0) skewX(${(-skew * f * cur[i].dir).toFixed(2)}deg) scale(${(1 + (scale - 1) * f).toFixed(3)})`;
        if (weight) c.style.fontVariationSettings = `"wght" ${Math.round(weight[0] + (weight[1] - weight[0]) * f)}`;
      });
      if (moving) raf = requestAnimationFrame(loop);
      else active = false;
    };
    const onScrollOrResize = () => (centers = []);

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [radius, lift, skew, scale, weight]);

  const words = text.split(" ");
  return (
    <Tag ref={ref} aria-label={text} className={cn("select-none", className)} style={weight ? { fontVariationSettings: `"wght" ${weight[0]}` } : undefined}>
      <span aria-hidden>
        {words.map((w, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {Array.from(w).map((ch, ci) => (
              <span key={ci} data-ch="" className="inline-block origin-bottom will-change-transform">
                {ch}
              </span>
            ))}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </Tag>
  );
}
