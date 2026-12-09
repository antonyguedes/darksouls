"use client";

import { type CSSProperties, type PointerEvent, type ReactNode, useRef } from "react";
import { cn } from "./_lib/cn";

export type BentoItem = {
  eyebrow?: string;
  title: string;
  body?: string;
  /** sm = 2/6 · md = 3/6 · lg = 4/6 × 2 rows · wide = 6/6 · tall = 2/6 × 2 rows */
  span?: "sm" | "md" | "lg" | "wide" | "tall";
  media?: { src: string; alt?: string; type?: "image" | "video"; poster?: string };
  /** custom visual (chart, UI fragment) rendered under the text */
  visual?: ReactNode;
  href?: string;
};

const SPAN = {
  sm: "md:col-span-2",
  md: "md:col-span-3",
  lg: "md:col-span-4 md:row-span-2",
  wide: "md:col-span-6",
  tall: "md:col-span-2 md:row-span-2",
};

/**
 * Bento grid whose borders and surfaces glow toward the cursor.
 * Spans must tile 6 columns: lg(4×2) + sm + sm · tall(2×2) + lg(4×2) · md + md · wide. Dense packing fills small holes.
 */
export function BentoGlowGrid({ items, className }: { items: BentoItem[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const cards = ref.current?.querySelectorAll<HTMLElement>("[data-bento]");
    cards?.forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  };

  return (
    <div ref={ref} onPointerMove={onMove} className={cn("group/bento grid gap-3 md:auto-rows-[minmax(15rem,auto)] md:grid-flow-dense md:grid-cols-6", className)}>
      {items.map((it, i) => {
        const Tag = it.href ? "a" : "article";
        return (
          <Tag
            key={it.title}
            {...(it.href ? { href: it.href } : {})}
            data-bento=""
            data-reveal=""
            className={cn(
              "relative isolate flex flex-col overflow-clip rounded-[28px] bg-bg-elevated p-7 ring-1 ring-inset ring-line",
              SPAN[it.span ?? "sm"],
            )}
            style={{ "--reveal-delay": `${0.05 + i * 0.07}s` } as CSSProperties}
          >
            {/* surface glow */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100"
              style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--accent) 14%, transparent), transparent 45%)" }}
            />
            {/* border glow */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[28px] p-px opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100"
              style={{
                background: "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--accent) 70%, transparent), transparent 50%)",
                WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />
            {it.eyebrow && <p className="eyebrow mb-4">{it.eyebrow}</p>}
            <h3 className="font-display text-h3 text-fg">{it.title}</h3>
            {it.body && <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-muted">{it.body}</p>}
            {it.visual && <div className="mt-6 flex-1">{it.visual}</div>}
            {it.media && (
              <div className="relative -mx-7 -mb-7 mt-6 min-h-40 flex-1 overflow-clip">
                {it.media.type === "video" ? (
                  <video className="absolute inset-0 size-full object-cover" src={it.media.src} poster={it.media.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="absolute inset-0 size-full object-cover" src={it.media.src} alt={it.media.alt ?? ""} loading="lazy" />
                )}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg-elevated via-transparent to-transparent" />
              </div>
            )}
          </Tag>
        );
      })}
    </div>
  );
}
