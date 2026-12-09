import type { ReactNode } from "react";
import { cn } from "./_lib/cn";

type Props = {
  /** phrase anchored to the left edge of the grid ("Your Money") */
  left: ReactNode;
  /** phrase anchored to the right edge ("Reimagined") */
  right: ReactNode;
  /** optional element in the gap (dot, year, badge) */
  center?: ReactNode;
  /** hairline drawing from the centre outwards on reveal (default true) */
  line?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE = {
  sm: "text-[clamp(1rem,1.6vw,1.35rem)]",
  md: "text-[clamp(1.25rem,2.2vw,1.875rem)]",
  lg: "text-[clamp(1.75rem,3.4vw,3rem)]",
};

/** Split-horizon subheadline: two short phrases pinned to opposite extremes of the grid. */
export function SplitHorizonBar({ left, right, center, line = true, size = "md", className }: Props) {
  return (
    <div
      data-observe=""
      className={cn(
        "cws-horizon flex items-baseline justify-between gap-5 font-display leading-none tracking-[-0.02em] max-md:flex-col max-md:items-stretch max-md:gap-3",
        SIZE[size],
        className,
      )}
    >
      <span className="cws-horizon-l">{left}</span>
      {(line || center) && (
        <span className="flex min-w-8 flex-1 items-center gap-4 self-center max-md:hidden" aria-hidden>
          {line && <span className="cws-hline h-px flex-1 bg-line" />}
          {center && <span className="shrink-0 text-[0.45em] tracking-normal text-muted">{center}</span>}
          {line && center && <span className="cws-hline h-px flex-1 bg-line" />}
        </span>
      )}
      <span className="cws-horizon-r max-md:self-end">{right}</span>
    </div>
  );
}
