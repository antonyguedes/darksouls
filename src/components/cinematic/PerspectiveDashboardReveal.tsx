"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { type CSSProperties, type ReactNode, useRef } from "react";
import { cn } from "./_lib/cn";
import { useCinematicMode } from "./_lib/mode";

export type DashCard = { title: string; value: string; x: string; y: string; delta?: string };

type Props = {
  /** the product UI: an <img> screenshot or in-page JSX mockup */
  children: ReactNode;
  /** floating metric cards around the dashboard (desktop positions in %) */
  cards?: DashCard[];
  /** starting tilt in degrees (default 24) */
  tilt?: number;
  /** ambient accent glow under the dashboard */
  glow?: boolean;
  className?: string;
};

/** The dashboard starts tilted back and blurred, then lands flat and sharp as you scroll in. */
export function PerspectiveDashboardReveal({ children, cards = [], tilt = 24, glow = true, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { still } = useCinematicMode();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [tilt, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [90, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.35, 1]);
  const filter = useTransform(scrollYProgress, [0, 0.8], ["blur(10px)", "blur(0px)"]);

  return (
    <div ref={ref} className={cn("relative mx-auto w-full max-w-[72rem]", className)} style={{ perspective: "1600px" }}>
      {glow && (
        <div
          aria-hidden
          className="absolute inset-x-[10%] bottom-[-10%] top-[30%] rounded-full opacity-40 blur-[100px]"
          style={{ background: "radial-gradient(ellipse at center, var(--accent), transparent 70%)" }}
        />
      )}
      <motion.div
        style={
          still
            ? { rotateX: 0, scale: 1, y: 0, opacity: 1, filter: "blur(0px)", transformOrigin: "50% 100%" }
            : { rotateX, scale, y, opacity, filter, transformOrigin: "50% 100%" }
        }
        className="relative overflow-clip rounded-[20px] shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9)] ring-1 ring-white/10"
      >
        {children}
      </motion.div>
      {cards.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 md:pointer-events-none md:absolute md:inset-0 md:mt-0 md:block">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              data-still-final=""
              initial={still ? false : { opacity: 0, y: 30, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.25 + i * 0.12 }}
              className="glass pointer-events-auto rounded-2xl px-4 py-3 md:absolute md:left-[var(--x)] md:top-[var(--y)] md:min-w-[11rem]"
              style={{ "--x": c.x, "--y": c.y } as CSSProperties}
            >
              <p className="text-[0.75rem] uppercase tracking-[0.14em] text-muted">{c.title}</p>
              <p className="mt-1 flex items-baseline gap-2 font-display text-2xl tracking-[-0.02em] text-fg">
                {c.value}
                {c.delta && <span className="font-sans text-xs text-accent">{c.delta}</span>}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
