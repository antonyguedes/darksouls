"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { cn } from "./_lib/cn";
import { useCinematicMode } from "./_lib/mode";

type Props = {
  /** The wordmark painted edge to edge behind the centerpiece (Grigoletto "big.Ether"). */
  word: string;
  /** Centerpiece in front of the word: product render, cut-out, 3D, video... */
  children?: ReactNode;
  variant?: "solid" | "outline" | "fade";
  /** text colour (default var(--fg)) */
  color?: string;
  /** word opacity (default 1; 0.1–0.2 for a ghost word) */
  opacity?: number;
  /** vertical anchor of the word */
  align?: "center" | "top" | "bottom";
  /** scroll parallax of the word: 0 = none, 0.15 = subtle, 0.3 = strong */
  parallax?: number;
  /** fraction of container width the word fills (default 0.935 = Grigoletto big.Ether 1346/1440) */
  fill?: number;
  /** elements positioned against the whole stage (badges, split-horizon bar, corner labels) */
  overlay?: ReactNode;
  /** renders an sr-only heading with the word (the visible word is decorative) */
  headingLevel?: 1 | 2 | 3;
  className?: string;
  wordClassName?: string;
  /** min height of the stage (default 100svh) */
  minHeight?: string;
};

/** Giant edge-to-edge backdrop wordmark with an overlapping centerpiece. */
export function GiantBackdropTitle({
  word,
  children,
  variant = "solid",
  color = "var(--fg)",
  opacity = 1,
  align = "center",
  parallax = 0.12,
  fill = 0.935,
  overlay,
  headingLevel,
  className,
  wordClassName,
  minHeight = "100svh",
}: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const { still } = useCinematicMode();
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-parallax * 100}%`, `${parallax * 100}%`]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const el = wordRef.current;
    if (!stage || !el) return;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = el.scrollWidth;
      const target = stage.clientWidth * fill;
      if (w > 0) el.style.fontSize = `${(target / w) * 100}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [word, fill]);

  const H = headingLevel ? (`h${headingLevel}` as const) : null;
  const approxVw = Math.min(32, 165 / Math.max(3, word.length));
  const paint =
    variant === "outline"
      ? { color: "transparent", WebkitTextStroke: `1.5px ${color}` }
      : variant === "fade"
        ? {
            color: "transparent",
            backgroundImage: `linear-gradient(180deg, ${color} 10%, color-mix(in oklab, ${color} 30%, transparent) 70%, transparent 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }
        : { color };

  return (
    <section ref={stageRef} className={cn("relative isolate grid w-full place-items-center overflow-clip", className)} style={{ minHeight }}>
      {H && <H className="sr-only">{word}</H>}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 z-0 flex justify-center",
          align === "center" && "top-1/2 -translate-y-1/2",
          align === "top" && "top-[8%]",
          align === "bottom" && "bottom-[4%]",
        )}
      >
        <motion.span
          ref={wordRef}
          className={cn("block whitespace-nowrap font-display leading-[0.8] tracking-[-0.055em]", wordClassName)}
          style={{ y: still ? 0 : y, opacity, fontSize: `${approxVw}vw`, ...paint }}
        >
          {word}
        </motion.span>
      </div>
      <div className="relative z-10 flex w-full items-center justify-center">{children}</div>
      {overlay ? <div className="pointer-events-none absolute inset-0 z-20 [&>*]:pointer-events-auto">{overlay}</div> : null}
    </section>
  );
}
