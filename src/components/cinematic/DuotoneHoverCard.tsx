import type { CSSProperties } from "react";
import { cn } from "./_lib/cn";

type Props = {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  meta?: string;
  href?: string;
  /** [shadow tone, highlight tone] — default near-black + accent */
  tones?: [string, string];
  /** CSS aspect ratio (default 4/5) */
  aspect?: string;
  className?: string;
};

/**
 * Duotone portrait/product card that blooms into full colour on hover/focus, lifts and reveals
 * its caption. Gives a cohesive look to mismatched photos (speakers, team, collection).
 */
export function DuotoneHoverCard({ src, alt, title, subtitle, meta, href, tones = ["#0a0a0b", "var(--accent)"], aspect = "4/5", className }: Props) {
  const Tag = href ? "a" : "figure";
  return (
    <Tag
      {...(href ? { href } : {})}
      className={cn("group relative block overflow-clip rounded-[24px] outline-none transition-transform duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 focus-visible:-translate-y-1.5", className)}
      style={{ aspectRatio: aspect } as CSSProperties}
    >
      <div className="absolute inset-0" style={{ background: tones[1] }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="absolute inset-0 size-full object-cover mix-blend-multiply grayscale contrast-[1.15] transition-[filter,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:mix-blend-normal group-hover:grayscale-0 group-hover:contrast-100 group-focus-visible:mix-blend-normal group-focus-visible:grayscale-0"
        />
        <div aria-hidden className="absolute inset-0 mix-blend-lighten transition-opacity duration-700 group-hover:opacity-0 group-focus-visible:opacity-0" style={{ background: tones[0] }} />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-5">
        {meta && <p className="eyebrow mb-2 text-white/70">{meta}</p>}
        <p className="font-display text-2xl leading-tight tracking-[-0.02em] text-white">{title}</p>
        {subtitle && (
          <p data-stateful="" className="grid grid-rows-[0fr] text-sm text-white/75 transition-[grid-template-rows] duration-500 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
            <span className="overflow-hidden pt-1">{subtitle}</span>
          </p>
        )}
      </figcaption>
    </Tag>
  );
}
