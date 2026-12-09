"use client";

import { useEffect, useRef, useState } from "react";
import { isStill } from "./_lib/mode";

type Props = {
  value: number;
  from?: number;
  /** seconds */
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  className?: string;
};

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Proof numbers that count up once in view. SSR renders the final value (SEO / no-JS safe). */
export function CountUp({ value, from = 0, duration = 1.8, decimals = 0, prefix = "", suffix = "", locale = "en-US", className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  const fmt = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!el || isStill()) return;
    setN(from);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / (duration * 1000));
          setN(from + (value - from) * easeOutExpo(p));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, from, duration]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}
      {fmt.format(n)}
      {suffix}
    </span>
  );
}
