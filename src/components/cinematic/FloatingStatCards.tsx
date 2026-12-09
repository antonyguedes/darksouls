"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { cn } from "./_lib/cn";
import { isStill } from "./_lib/mode";

export type StatCard = {
  value: string;
  label: string;
  /** desktop position inside the parent, e.g. "6%" / "62%" */
  x: string;
  y: string;
  /** pointer parallax depth 0..1 (default 0.5) */
  depth?: number;
  /** degrees (default 0) */
  rotate?: number;
  icon?: ReactNode;
};

type Props = {
  cards: StatCard[];
  /** seconds before the first card */
  delay?: number;
  /** glass (default) or glass-strong when cards sit over bright media/type */
  material?: "glass" | "glass-strong";
  className?: string;
  cardClassName?: string;
};

/**
 * Asymmetric floating glass stat cards (Grigoletto: "$2B+ Managed Assets", "ZERO Hidden Fees").
 * Place inside a `relative` hero. Desktop: absolutely scattered with pointer parallax.
 * Mobile: a calm horizontal row.
 */
export function FloatingStatCards({ cards, delay = 0.6, material = "glass", className, cardClassName }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || isStill() || window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-depth]"));
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      for (const el of els) {
        const d = Number(el.dataset.depth);
        el.style.translate = `${(-cx * 36 * d).toFixed(2)}px ${(-cy * 28 * d).toFixed(2)}px`;
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "md:pointer-events-none md:absolute md:inset-0 md:z-20",
        "max-md:relative max-md:flex max-md:snap-x max-md:gap-3 max-md:overflow-x-auto max-md:px-5 max-md:pb-2",
        className,
      )}
    >
      {cards.map((c, i) => (
        <div
          key={`${c.label}-${i}`}
          data-depth={c.depth ?? 0.5}
          className="md:absolute md:left-[var(--x)] md:top-[var(--y)] max-md:shrink-0 max-md:snap-start"
          style={{ "--x": c.x, "--y": c.y } as CSSProperties}
        >
          <div
            data-reveal=""
            className={cn(
              material, "pointer-events-auto flex h-[152px] w-[160px] flex-col justify-between rounded-[22px] p-4 text-left",
              cardClassName,
            )}
            style={
              {
                "--reveal-delay": `${delay + i * 0.12}s`,
                "--reveal-y": "18px",
                "--reveal-scale": "0.96",
                rotate: c.rotate ? `${c.rotate}deg` : undefined,
              } as CSSProperties
            }
          >
            <span className="text-muted">{c.icon ?? <span className="block size-1.5 rounded-full bg-accent" />}</span>
            <span>
              <span className="block font-display text-[2rem] leading-none tracking-[-0.03em] text-fg">{c.value}</span>
              <span className="mt-2 block text-[0.75rem] uppercase leading-tight tracking-[0.12em] text-muted">{c.label}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
