"use client";

import { useEffect, useState } from "react";
import { cn } from "./_lib/cn";

type Props = {
  /** ISO date-time, e.g. "2027-03-14T19:00:00-03:00" */
  target: string;
  labels?: { days: string; hours: string; minutes: string; seconds: string };
  /** text once the date has passed */
  expired?: string;
  size?: "md" | "lg";
  /** glass tiles around each unit */
  tiles?: boolean;
  className?: string;
};

const diff = (target: number) => {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, done: s === 0 };
};

/** Countdown for drops and events. Renders "--" on the server (no hydration mismatch). */
export function CountdownUrgency({
  target,
  labels = { days: "days", hours: "hours", minutes: "min", seconds: "sec" },
  expired = "Live now",
  size = "lg",
  tiles = true,
  className,
}: Props) {
  const t = Date.parse(target);
  const [left, setLeft] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setLeft(diff(t));
    const id = setInterval(() => setLeft(diff(t)), 1000);
    return () => clearInterval(id);
  }, [t]);

  if (left?.done) return <p className={cn("font-display text-h2 text-fg", className)}>{expired}</p>;

  const units: [string, number | undefined][] = [
    [labels.days, left?.d],
    [labels.hours, left?.h],
    [labels.minutes, left?.m],
    [labels.seconds, left?.s],
  ];
  return (
    <div className={cn("flex items-stretch gap-2 md:gap-3", className)} role="timer" aria-live="off">
      {units.map(([label, v]) => (
        <div key={label} className={cn("flex min-w-[4.5rem] flex-col items-center justify-center rounded-2xl px-3 py-3 md:min-w-[6.5rem] md:py-4", tiles && "glass")}>
          <span className={cn("relative block overflow-hidden font-display leading-none tracking-[-0.04em] text-fg", size === "lg" ? "text-[clamp(2rem,4vw,3.25rem)]" : "text-[clamp(1.5rem,3vw,2.25rem)]")} style={{ fontVariantNumeric: "tabular-nums" }}>
            <span key={v ?? "x"} data-still-final="" className="block animate-[cws-tick_0.5s_var(--ease-out-expo)]">
              {v === undefined ? "--" : String(v).padStart(2, "0")}
            </span>
          </span>
          <span className="mt-2 text-[0.75rem] uppercase tracking-[0.16em] text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
