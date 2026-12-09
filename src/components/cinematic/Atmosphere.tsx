import type { CSSProperties } from "react";
import { cn } from "./_lib/cn";

/*
 * Atmosphere layers (server components, zero JS). Stack them inside a `relative` parent,
 * or use `fixed` for page-wide overlays. Animated ones carry [data-still-final] so
 * ?qa=1 and reduced motion freeze them.
 */

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

type GrainProps = {
  /** 0.04–0.15 (default 0.08) */
  opacity?: number;
  blend?: "overlay" | "soft-light" | "normal" | "screen";
  /** jittering grain (steps animation, off in still mode) */
  animated?: boolean;
  /** fixed = whole page (default); false = fills the nearest relative parent */
  fixed?: boolean;
  className?: string;
};

/** Analog film grain. Unifies video and UI and kills gradient banding. */
export function FilmGrainOverlay({ opacity = 0.08, blend = "overlay", animated = false, fixed = true, className }: GrainProps) {
  return (
    <div
      aria-hidden
      data-still-final={animated ? "" : undefined}
      className={cn(
        "pointer-events-none z-[60]",
        fixed ? "fixed -inset-[50%] h-[200%] w-[200%]" : "absolute -inset-[50%] h-[200%] w-[200%]",
        animated && "animate-[cws-grain_0.9s_steps(6)_infinite]",
        className,
      )}
      style={{ backgroundImage: NOISE, backgroundSize: "240px 240px", opacity, mixBlendMode: blend }}
    />
  );
}

type VignetteProps = { strength?: number; color?: string; fixed?: boolean; className?: string };

/** Darkens the frame edges; pulls the eye to the centre. */
export function EdgeVignette({ strength = 0.55, color = "0 0 0", fixed = false, className }: VignetteProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none inset-0 z-[5]", fixed ? "fixed" : "absolute", className)}
      style={{ background: `radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgb(${color} / ${strength}) 100%)` }}
    />
  );
}

type LeakProps = {
  corner?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** two warm tones, e.g. ["#ff9a3c", "#ff3d6e"] */
  colors?: [string, string];
  /** 0..1 (default 0.55) */
  intensity?: number;
  /** slow drift (off in still mode) */
  drift?: boolean;
  className?: string;
};

/** Warm analog light leak bleeding from one corner (blend: screen). */
export function CornerLightLeak({ corner = "top-right", colors = ["#ff9a3c", "#ff3d6e"], intensity = 0.55, drift = true, className }: LeakProps) {
  const pos = {
    "top-left": "-left-[20%] -top-[30%]",
    "top-right": "-right-[20%] -top-[30%]",
    "bottom-left": "-left-[20%] -bottom-[30%]",
    "bottom-right": "-right-[20%] -bottom-[30%]",
  }[corner];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 z-[4] overflow-clip", className)}>
      <div
        data-still-final={drift ? "" : undefined}
        className={cn("absolute h-[90%] w-[70%] rounded-full blur-[90px]", pos, drift && "animate-[cws-leak_14s_ease-in-out_infinite_alternate]")}
        style={{
          background: `radial-gradient(circle at 50% 50%, ${colors[0]} 0%, ${colors[1]} 38%, transparent 70%)`,
          opacity: intensity,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
}

type MeshProps = {
  /** 2–4 colours; default uses the accent */
  colors?: string[];
  /** 0..1 (default 0.5) */
  intensity?: number;
  /** seconds per drift cycle (default 22) */
  speed?: number;
  className?: string;
};

/**
 * Slow-drifting blurred gradient mesh. Use ONLY behind type-led heroes with no media,
 * and keep it quiet: it is atmosphere, never "the visual".
 */
export function DriftingGradientMesh({ colors = ["var(--accent)", "#c2185b", "#1e2a78"], intensity = 0.5, speed = 22, className }: MeshProps) {
  const blobs = [
    { c: colors[0], cls: "left-[-10%] top-[-20%] h-[70%] w-[60%]", anim: `cws-drift-a ${speed}s ease-in-out infinite alternate` },
    { c: colors[1] ?? colors[0], cls: "right-[-15%] top-[10%] h-[65%] w-[55%]", anim: `cws-drift-b ${speed * 1.3}s ease-in-out infinite alternate` },
    { c: colors[2] ?? colors[0], cls: "left-[20%] bottom-[-30%] h-[70%] w-[60%]", anim: `cws-drift-c ${speed * 1.6}s ease-in-out infinite alternate` },
    ...(colors[3] ? [{ c: colors[3], cls: "right-[10%] bottom-[-10%] h-[45%] w-[40%]", anim: `cws-drift-a ${speed * 0.9}s ease-in-out infinite alternate-reverse` }] : []),
  ];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-[1] overflow-clip", className)} style={{ opacity: intensity }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          data-still-final=""
          className={cn("absolute rounded-full blur-[100px]", b.cls)}
          style={{ background: `radial-gradient(circle, ${b.c} 0%, transparent 68%)`, animation: b.anim } as CSSProperties}
        />
      ))}
    </div>
  );
}
