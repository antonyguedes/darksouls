"use client";

import { type ElementType, type ReactNode, useRef } from "react";
import { cn } from "./_lib/cn";
import { EASE, gsap, SplitText, useGSAP } from "./_lib/gsap";
import { isStill } from "./_lib/mode";

type Props = {
  children: ReactNode;
  as?: ElementType;
  /** seconds */
  delay?: number;
  /** seconds between lines */
  stagger?: number;
  duration?: number;
  /** ScrollTrigger start (default "top 85%") */
  start?: string;
  className?: string;
};

/**
 * Paragraph/heading whose real rendered lines rise out of masks (GSAP SplitText, re-splits on
 * resize and font load). Use for ledes and manifestos; for display headlines prefer WordMaskReveal.
 */
export function LineMaskReveal({ children, as: Tag = "p", delay = 0, stagger = 0.09, duration = 1.1, start = "top 85%", className }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (isStill()) {
        el.setAttribute("data-in", "");
        return;
      }
      let split: SplitText | undefined;
      let cancelled = false;
      document.fonts.ready.then(() => {
        if (cancelled) return;
        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "cws-line",
          onSplit(self) {
            el.setAttribute("data-in", "");
            return gsap.from(self.lines, {
              yPercent: 112,
              duration,
              stagger,
              delay,
              ease: EASE.out,
              scrollTrigger: { trigger: el, start, once: true },
            });
          },
        });
      });
      return () => {
        cancelled = true;
        split?.revert();
      };
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-lines="" className={cn(className)}>
      {children}
    </Tag>
  );
}
