"use client";

import { type ReactNode, useRef } from "react";
import { cn } from "./_lib/cn";
import { gsap, useGSAP } from "./_lib/gsap";
import { isStill } from "./_lib/mode";

type Props = {
  /** panels: give each its own width, e.g. className="w-[78vw] md:w-[38vw] shrink-0" */
  children: ReactNode;
  /** optional intro panel that scrolls in first (title, counter...) */
  intro?: ReactNode;
  /** Tailwind gap class (default gap-6 md:gap-10) */
  gapClassName?: string;
  /** show a progress hairline (default true) */
  progress?: boolean;
  className?: string;
  trackClassName?: string;
};

/**
 * Pinned horizontal gallery: vertical scroll drives the track sideways (desktop).
 * Elements inside with [data-track-parallax] drift against the motion.
 * Mobile and still mode: a native scroll-snap rail.
 */
export function PinnedHorizontalTrack({ children, intro, gapClassName = "gap-6 md:gap-10", progress = true, className, trackClassName }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isStill()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const track = trackRef.current!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        track.querySelectorAll<HTMLElement>("[data-track-parallax]").forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -10 },
            {
              xPercent: 10,
              ease: "none",
              scrollTrigger: { trigger: el, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={cn("relative w-full overflow-clip", className)}>
      <div className="flex min-h-[100svh] flex-col justify-center py-16 md:py-0">
        <div
          ref={trackRef}
          className={cn(
            "flex w-max items-center px-5 will-change-transform md:px-[6vw]",
            "max-md:w-full max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:[&>*]:snap-start",
            "[html[data-qa]_&]:w-full [html[data-qa]_&]:flex-wrap [html[data-qa]_&]:justify-start",
            gapClassName,
            trackClassName,
          )}
        >
          {intro && <div className="shrink-0">{intro}</div>}
          {children}
        </div>
        {progress && (
          <div className="mx-auto mt-10 hidden h-px w-[min(28rem,60vw)] bg-line md:block" aria-hidden>
            <div ref={barRef} className="h-full origin-left scale-x-0 bg-fg" />
          </div>
        )}
      </div>
    </section>
  );
}
