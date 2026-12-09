"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { type PointerEvent, type ReactNode, useRef } from "react";
import { cn } from "./_lib/cn";
import { useCinematicMode } from "./_lib/mode";

type Props = {
  children: ReactNode;
  /** 0..1 share of the cursor offset the element follows (default 0.35) */
  strength?: number;
  /** extra px around the element that already attracts (default 36) */
  radius?: number;
  className?: string;
};

/** Wrap any CTA: it leans toward the cursor with a spring and snaps back. Off on touch/still. */
export function MagneticButton({ children, strength = 0.35, radius = 36, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.6 });
  const { touch, still } = useCinematicMode();
  const off = touch || still;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (off || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn("inline-block", className)}
      style={{ padding: radius, margin: -radius }}
    >
      <motion.div style={{ x: sx, y: sy }} className="inline-block">
        {children}
      </motion.div>
    </div>
  );
}
