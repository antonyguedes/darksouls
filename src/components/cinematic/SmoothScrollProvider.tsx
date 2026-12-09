"use client";

import Lenis from "lenis";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { gsap, ScrollTrigger } from "./_lib/gsap";
import { isStill } from "./_lib/mode";

type ScrollTarget = string | number | HTMLElement;
type ScrollOpts = { offset?: number; immediate?: boolean; duration?: number };

type Ctx = { lenis: Lenis | null; scrollTo: (target: ScrollTarget, opts?: ScrollOpts) => void };

function nativeScrollTo(target: ScrollTarget, opts?: ScrollOpts) {
  const behavior: ScrollBehavior = opts?.immediate || isStill() ? "auto" : "smooth";
  if (typeof target === "number") return window.scrollTo({ top: target, behavior });
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + (opts?.offset ?? 0);
  window.scrollTo({ top, behavior });
}

const LenisContext = createContext<Ctx>({ lenis: null, scrollTo: nativeScrollTo });

/** Access Lenis (null in still mode) and a scrollTo that works with or without it. */
export function useSmoothScroll(): Ctx {
  return useContext(LenisContext);
}

const OBSERVED = "[data-reveal]:not([data-in]), [data-observe]:not([data-in])";

function startRevealObserver(still: boolean) {
  const mark = (el: Element) => el.setAttribute("data-in", "");
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const repeat = e.target.hasAttribute("data-reveal-repeat");
        if (e.isIntersecting) {
          mark(e.target);
          if (!repeat) io.unobserve(e.target);
        } else if (repeat) {
          e.target.removeAttribute("data-in");
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  const handle = (el: Element) => (still ? mark(el) : io.observe(el));
  const scan = (root: ParentNode) => root.querySelectorAll(OBSERVED).forEach(handle);
  scan(document);
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      m.addedNodes.forEach((n) => {
        if (!(n instanceof Element)) return;
        if (n.matches(OBSERVED)) handle(n);
        scan(n);
      });
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    io.disconnect();
    mo.disconnect();
  };
}

type Props = {
  children: ReactNode;
  /** Lenis smoothing (0.08 = floaty, 0.1 default, 0.14 = snappy). */
  lerp?: number;
  wheelMultiplier?: number;
  /** Smooth touch scrolling too (off by default: native touch feels better). */
  syncTouch?: boolean;
};

/**
 * Put once in the root layout, inside <body>. It:
 *  - marks <html data-hydrated> (cancels the CSS fail-safe),
 *  - runs the reveal observer for <Reveal>, <WordMaskReveal> and [data-observe] elements,
 *  - starts Lenis and drives it from the GSAP ticker so ScrollTrigger stays in sync,
 *  - does nothing smooth in still mode (?qa=1 or prefers-reduced-motion): native scroll, final states.
 */
export function SmoothScrollProvider({ children, lerp = 0.1, wheelMultiplier = 1, syncTouch = false }: Props) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-hydrated", "");
    const still = isStill();
    const stopReveal = startRevealObserver(still);
    if (still) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return stopReveal;
    }
    const instance = new Lenis({ lerp, wheelMultiplier, syncTouch, anchors: true });
    // page scripts (e.g. modal sequences) can pause smooth scrolling through window.__lenis
    (window as unknown as { __lenis?: Lenis }).__lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      instance.destroy();
      setLenis(null);
      stopReveal();
    };
  }, [lerp, wheelMultiplier, syncTouch]);

  const value = useMemo<Ctx>(
    () => ({
      lenis,
      scrollTo: (target, opts) => {
        if (lenis) {
          lenis.scrollTo(target as never, { offset: opts?.offset ?? 0, immediate: opts?.immediate, duration: opts?.duration });
        } else nativeScrollTo(target, opts);
      },
    }),
    [lenis],
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

export { SmoothScrollProvider as CinematicProvider };
