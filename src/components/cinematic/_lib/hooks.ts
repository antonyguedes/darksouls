"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

/** True once (or while) the element is in view. */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { once = true, threshold = 0.15, rootMargin = "0px 0px -8% 0px" }: { once?: boolean; threshold?: number; rootMargin?: string } = {},
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, threshold, rootMargin]);
  return inView;
}

/**
 * Tracks which of N step elements sits in the middle band of the viewport.
 * Used by sticky stories (StickyStorySplit, StickyPhoneScreenSwap).
 */
export function useActiveStep(count: number, band = "-45% 0px -45% 0px") {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = refs.current.slice(0, count).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.step);
            if (!Number.isNaN(i)) setActive(i);
          }
        }
      },
      { rootMargin: band, threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [count, band]);
  const register = (i: number) => (el: HTMLElement | null) => {
    refs.current[i] = el;
  };
  return { active, register };
}

/** Pause work when the tab is hidden or the element is offscreen. */
export function useVisibleOnScreen<T extends Element>(ref: RefObject<T | null>, rootMargin = "200px"): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    }, { rootMargin });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref, rootMargin]);
  return visible;
}
