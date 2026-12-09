import { type ReactNode, useId } from "react";
import { cn } from "./_lib/cn";

type Props = {
  /** "AI digital Banking" → repeated around the circle */
  text: string;
  /** px (default 132) */
  size?: number;
  /** times the text is repeated (default 2) */
  repeat?: number;
  separator?: string;
  /** seconds per turn (default 18; 0 = static) */
  speed?: number;
  reverse?: boolean;
  /** centre content (default: an up-right arrow) */
  children?: ReactNode;
  href?: string;
  /** text size in viewBox units (default 8.4) */
  fontSize?: number;
  className?: string;
};

/** Typographic seal: text on a circular <textPath>, slowly rotating, with a centre glyph. */
export function CircularTextBadge({
  text,
  size = 132,
  repeat = 2,
  separator = " · ",
  speed = 18,
  reverse = false,
  children,
  href,
  fontSize = 8.4,
  className,
}: Props) {
  const id = `cws-circle-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const r = 38;
  const circumference = 2 * Math.PI * r;
  const content = Array.from({ length: repeat }, () => `${text}${separator}`).join("");
  const Tag = href ? "a" : "div";

  return (
    <Tag
      {...(href ? { href, "aria-label": text } : { role: "img", "aria-label": text })}
      className={cn("group inline-grid shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <span className="relative grid size-full place-items-center">
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        data-still-final={speed ? "" : undefined}
        className="absolute inset-0 size-full"
        style={speed ? { animation: `cws-spin ${speed}s linear infinite${reverse ? " reverse" : ""}` } : undefined}
      >
        <defs>
          <path id={id} d={`M 50,50 m -${r},0 a ${r},${r} 0 1,1 ${2 * r},0 a ${r},${r} 0 1,1 -${2 * r},0`} />
        </defs>
        <text
          fill="currentColor"
          style={{ fontSize, letterSpacing: "0.08em", textTransform: "uppercase" }}
          className="font-mono"
        >
          <textPath href={`#${id}`} textLength={circumference - 1} lengthAdjust="spacing">
            {content}
          </textPath>
        </text>
      </svg>
      <span className="relative grid size-[42%] place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110">
        {children ?? (
          <svg viewBox="0 0 24 24" className="size-[46%]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      </span>
    </Tag>
  );
}
