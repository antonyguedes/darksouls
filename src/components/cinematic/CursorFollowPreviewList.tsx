"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "./_lib/cn";
import { isStill } from "./_lib/mode";

export type PreviewRow = { title: string; meta?: string; year?: string; href?: string; image: string; alt?: string };

type Props = {
  rows: PreviewRow[];
  /** preview size in px (default 340×240) */
  preview?: { w: number; h: number };
  className?: string;
};

/**
 * "Selected work" list: hovering a row floats its image after the cursor (lerp + velocity tilt).
 * Touch: thumbnails inline. Studio-grade signature for portfolios and agencies.
 */
export function CursorFollowPreviewList({ rows, preview = { w: 340, h: 240 }, className }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (isStill() || window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    setEnabled(true);
    const box = boxRef.current;
    if (!box) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const loop = () => {
      const dx = tx - x;
      x += dx * 0.14;
      y += (ty - y) * 0.14;
      const rot = Math.max(-10, Math.min(10, dx * 0.06));
      box.style.transform = `translate3d(${x - preview.w / 2}px, ${y - preview.h / 2}px, 0) rotate(${rot.toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [preview.w, preview.h]);

  return (
    <div className={cn("relative", className)} onPointerLeave={() => setActive(null)}>
      <ul className="group/list border-b border-line">
        {rows.map((r, i) => {
          const Row = r.href ? "a" : "div";
          return (
            <li key={r.title} className="border-t border-line">
              <Row
                {...(r.href ? { href: r.href } : {})}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn(
                  "flex items-center gap-5 py-6 transition-opacity duration-500 md:py-8",
                  enabled && active !== null && active !== i && "opacity-35",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.image} alt="" className="size-14 shrink-0 rounded-xl object-cover md:hidden" loading="lazy" />
                <span className="flex-1 font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-[1] tracking-[-0.03em] text-fg transition-transform duration-500 ease-[var(--ease-out-expo)] md:group-hover/list:[&:hover]:translate-x-3">
                  {r.title}
                </span>
                {r.meta && <span className="hidden text-sm text-muted md:block">{r.meta}</span>}
                {r.year && <span className="eyebrow w-16 text-right">{r.year}</span>}
              </Row>
            </li>
          );
        })}
      </ul>
      {enabled && (
        <div
          ref={boxRef}
          aria-hidden
          data-stateful=""
          className="pointer-events-none fixed left-0 top-0 z-40 overflow-clip rounded-2xl"
          style={{ width: preview.w, height: preview.h }}
        >
          <div
            className="size-full transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]"
            style={{ opacity: active === null ? 0 : 1, transform: active === null ? "scale(0.6)" : "scale(1)" }}
          >
            {rows.map((r, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={r.title}
                src={r.image}
                alt=""
                className="absolute inset-0 size-full object-cover transition-opacity duration-300"
                style={{ opacity: active === i ? 1 : 0 }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
