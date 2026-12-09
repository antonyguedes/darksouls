"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { cn } from "./_lib/cn";
import { isStill } from "./_lib/mode";

type Props = {
  children: ReactNode;
  /** px per second (default 50) */
  speed?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  /** CSS length between items and between copies (default 3rem) */
  gap?: string;
  /** soft edge fade (default true) */
  fade?: boolean;
  /** scroll velocity speeds the band up and flips its direction with the scroll */
  scrollBoost?: boolean;
  className?: string;
};

/** Seamless infinite marquee (logos, giant words, image strips). WAAPI, no layout jank. */
export function InfiniteMarquee({ children, speed = 50, reverse = false, pauseOnHover = true, gap = "3rem", fade = true, scrollBoost = false, className }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const copy = copyRef.current;
    if (!track || !copy || isStill()) return;
    let anim: Animation | null = null;
    let boost = 0;
    let dir = 1;
    let lastY = window.scrollY;
    let raf = 0;

    const build = () => {
      anim?.cancel();
      const w = copy.getBoundingClientRect().width;
      if (!w) return;
      anim = track.animate(
        [{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-w}px,0,0)` }],
        { duration: (w / speed) * 1000, iterations: Infinity, direction: reverse ? "reverse" : "normal" },
      );
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(copy);

    const onScroll = () => {
      const y = window.scrollY;
      const v = y - lastY;
      lastY = y;
      boost = Math.min(4, boost + Math.abs(v) / 120);
      if (Math.abs(v) > 1) dir = v > 0 ? 1 : -1;
    };
    const loop = () => {
      boost *= 0.92;
      if (anim) anim.playbackRate = (1 + boost) * dir;
      raf = requestAnimationFrame(loop);
    };
    if (scrollBoost) {
      window.addEventListener("scroll", onScroll, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    const root = track.parentElement;
    const pause = () => pauseOnHover && anim?.pause();
    const play = () => pauseOnHover && anim?.play();
    root?.addEventListener("pointerenter", pause);
    root?.addEventListener("pointerleave", play);
    return () => {
      anim?.cancel();
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      root?.removeEventListener("pointerenter", pause);
      root?.removeEventListener("pointerleave", play);
    };
  }, [speed, reverse, pauseOnHover, scrollBoost]);

  const mask = fade ? "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)" : undefined;
  return (
    <div className={cn("relative overflow-clip", className)} style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div ref={copyRef} className="flex shrink-0 items-center" style={{ gap, paddingRight: gap } as CSSProperties}>
          {children}
        </div>
        <div aria-hidden className="flex shrink-0 items-center" style={{ gap, paddingRight: gap } as CSSProperties}>
          {children}
        </div>
      </div>
    </div>
  );
}
