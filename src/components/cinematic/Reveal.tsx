import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";

type RevealProps = {
  as?: ElementType;
  /** seconds */
  delay?: number;
  /** px travel on Y (default 24) */
  y?: number;
  x?: number;
  /** px of blur to clear (0 = none; 10 for "blur-rise") */
  blur?: number;
  /** start scale (0.96 for a subtle settle) */
  scale?: number;
  /** seconds (default 0.9) */
  duration?: number;
  /** re-hide when it leaves the viewport */
  repeat?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "style" | "className" | "children">;

/**
 * Zero-JS scroll reveal (server component). SmoothScrollProvider adds [data-in] when visible.
 * Stagger by passing increasing delays: `delay={0.1 + i * 0.08}`.
 * Still mode (?qa=1 / reduced motion) shows the final state immediately.
 */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  y = 24,
  x = 0,
  blur = 0,
  scale = 1,
  duration,
  repeat,
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const vars = {
    "--reveal-delay": `${delay}s`,
    "--reveal-y": `${y}px`,
    "--reveal-x": `${x}px`,
    "--reveal-blur": `${blur}px`,
    "--reveal-scale": String(scale),
    ...(duration ? { "--reveal-duration": `${duration}s` } : {}),
  } as CSSProperties;
  return (
    <Tag
      data-reveal=""
      data-reveal-repeat={repeat ? "" : undefined}
      className={className}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
