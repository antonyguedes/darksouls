"use client";

import { useCallback, useSyncExternalStore } from "react";

const noop = () => () => {};

/** Subscribe to a media query without hydration mismatches (server snapshot = `server`). */
export function useMediaQuery(query: string, server = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => server);
}

export type CinematicMode = {
  /** ?qa=1 screenshot mode: everything rendered in its final, unrolled state. */
  qa: boolean;
  /** prefers-reduced-motion: reduce */
  reduced: boolean;
  /** qa || reduced → no smoothing, no pinning, no scrubbing, final states. */
  still: boolean;
  /** hover: none or coarse pointer → no cursor effects. */
  touch: boolean;
  /** true after hydration (client values are real). */
  ready: boolean;
};

export function isQaMode(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.qa === "1";
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Imperative check for effects: true when animations must render their final state. */
export function isStill(): boolean {
  return isQaMode() || prefersReducedMotion();
}

export function useCinematicMode(): CinematicMode {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const touch = useMediaQuery("(hover: none), (pointer: coarse)");
  const qa = useSyncExternalStore(noop, isQaMode, () => false);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return { qa, reduced, touch, still: qa || reduced, ready };
}
