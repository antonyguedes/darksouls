import { type CSSProperties, type ElementType, Fragment } from "react";
import { cn } from "./_lib/cn";

type Props = {
  /** Use "\n" for hand-set line breaks and *word* for accent words (italic serif, muted). */
  text: string;
  as?: ElementType;
  /** "rise" = masked words rise from 112%; "blur" = words exhale in from blur. */
  variant?: "rise" | "blur";
  /** seconds before the first word */
  delay?: number;
  /** ms between words (60–100) */
  stagger?: number;
  /** seconds per word (default 1.1) */
  duration?: number;
  /** class for *accent* words */
  accentClassName?: string;
  /** keep each hand-set line on one line from md up (only for wide, free-standing headlines) */
  nowrapLines?: boolean;
  className?: string;
};

/**
 * Headline whose words rise out of masks (or blur in) when it enters the viewport.
 * Server component: words are wrapped at render time, so there is no layout shift.
 */
export function WordMaskReveal({
  text,
  as: Tag = "h2",
  variant = "rise",
  delay = 0,
  stagger = 70,
  duration,
  accentClassName = "cws-accent font-display italic text-muted",
  nowrapLines = false,
  className,
}: Props) {
  let i = 0;
  const lines = text.split("\n");
  return (
    <Tag
      className={cn("cws-words", className)}
      data-observe=""
      data-variant={variant}
      style={
        {
          "--cws-delay": `${delay}s`,
          "--cws-stagger": `${stagger}ms`,
          ...(duration ? { "--cws-duration": `${duration}s` } : {}),
        } as CSSProperties
      }
    >
      {lines.map((line, li) => (
        <span key={li} className={cn("block [text-wrap:balance]", nowrapLines && "md:whitespace-nowrap")}>
          {line
            .split(/\s+/)
            .filter(Boolean)
            .map((word, wi, arr) => {
              const accent = /^\*.*\*[.,!?;:]*$/.test(word);
              const clean = word.replace(/\*/g, "");
              const idx = i++;
              return (
                <Fragment key={wi}>
                  <span className="cws-w">
                    <span className={cn("cws-wi", accent && accentClassName)} style={{ "--i": idx } as CSSProperties}>
                      {clean}
                    </span>
                  </span>
                  {wi < arr.length - 1 ? " " : null}
                </Fragment>
              );
            })}
        </span>
      ))}
    </Tag>
  );
}
