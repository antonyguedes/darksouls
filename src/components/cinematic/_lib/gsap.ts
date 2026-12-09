"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

/** Shared easing vocabulary (mirrors catalog/motion-modes.yaml). */
export const EASE = {
  out: "expo.out", // entrances  ≈ cubic-bezier(0.16,1,0.3,1)
  outSoft: "power3.out", // body fade-ups
  inOut: "power3.inOut", // state-to-state (Smart Animate "ease in and out")
  spring: "back.out(1.6)", // pops, checks
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
