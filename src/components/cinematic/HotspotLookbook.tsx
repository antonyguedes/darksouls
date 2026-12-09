"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "./_lib/cn";

export type Hotspot = {
  /** position in % of the image */
  x: number;
  y: number;
  title: string;
  price?: string;
  note?: string;
  image?: string;
  href?: string;
};

type Props = {
  image: string;
  alt: string;
  hotspots: Hotspot[];
  /** CSS aspect ratio (default 16/10) */
  aspect?: string;
  ctaLabel?: string;
  className?: string;
};

/** "Shop the look": pulsing hotspots on a lifestyle image open glass product cards. */
export function HotspotLookbook({ image, alt, hotspots, aspect = "16/10", ctaLabel = "Shop", className }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative overflow-clip rounded-[28px]", className)} style={{ aspectRatio: aspect }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={alt} className="absolute inset-0 size-full object-cover" loading="lazy" />
      <div aria-hidden className="absolute inset-0 bg-black/15" />
      {hotspots.map((h, i) => {
        const isOpen = open === i;
        const id = `hs-${uid}-${i}`;
        const right = h.x > 58;
        const below = h.y < 40;
        return (
          <div key={id} className="absolute" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={id}
              aria-label={h.title}
              onClick={() => setOpen(isOpen ? null : i)}
              className="relative grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
            >
              <span aria-hidden data-still-final="" className="absolute inset-1.5 animate-[cws-ping_2.2s_var(--ease-out-quint)_infinite] rounded-full bg-white/50" />
              <span className={cn("relative grid size-8 place-items-center rounded-full bg-white text-black shadow-lg transition-transform duration-300", isOpen && "rotate-45")}>
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </span>
            </button>
            <div
              id={id}
              role="dialog"
              aria-label={h.title}
              hidden={!isOpen}
              className={cn(
                "glass-strong absolute z-20 w-60 rounded-2xl p-3 text-left max-md:fixed max-md:inset-x-4 max-md:bottom-4 max-md:top-auto max-md:w-auto",
                right ? "md:right-6" : "md:left-6",
                below ? "md:top-4" : "md:bottom-4",
              )}
            >
              {h.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={h.image} alt="" className="mb-3 aspect-[4/3] w-full rounded-xl object-cover" />
              )}
              <p className="font-display text-lg leading-tight text-fg">{h.title}</p>
              {h.note && <p className="mt-1 text-xs text-muted">{h.note}</p>}
              <div className="mt-3 flex items-center justify-between">
                {h.price && <span className="text-sm text-fg" style={{ fontVariantNumeric: "tabular-nums" }}>{h.price}</span>}
                {h.href && (
                  <a href={h.href} className="rounded-full bg-fg px-4 py-1.5 text-xs font-medium text-bg">
                    {ctaLabel}
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
