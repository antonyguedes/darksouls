"use client";

import type { ReactNode } from "react";
import { cn } from "./_lib/cn";
import { useActiveStep } from "./_lib/hooks";

export type StoryMedia = { type?: "image" | "video"; src: string; alt?: string; poster?: string };
export type StoryStep = { eyebrow?: string; title: string; body?: ReactNode; media: StoryMedia };

type Props = {
  steps: StoryStep[];
  /** which side the sticky media sits on (default right) */
  mediaSide?: "left" | "right";
  /** media frame aspect ratio (default 4/5) */
  aspect?: string;
  /** show "01 / 04" counters (default true) */
  counters?: boolean;
  className?: string;
};

function Media({ m, className }: { m: StoryMedia; className?: string }) {
  return m.type === "video" ? (
    <video className={className} src={m.src} poster={m.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={m.src} alt={m.alt ?? ""} loading="lazy" decoding="async" />
  );
}

/**
 * Magazine sticky-scroll: one column of text steps scrolls while the other column's media
 * stays pinned and crossfades to the active step. Mobile: media inline above each step.
 */
export function StickyStorySplit({ steps, mediaSide = "right", aspect = "4/5", counters = true, className }: Props) {
  const { active, register } = useActiveStep(steps.length);
  const pad = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <section className={cn("container-cine relative grid gap-x-[6vw] md:grid-cols-2", className)}>
      <div className={cn("cws-story-sticky relative hidden md:block", mediaSide === "left" ? "md:order-1" : "md:order-2")}>
        <div className="sticky top-0 flex h-[100svh] items-center">
          <div data-stateful="" className="relative w-full overflow-clip rounded-[28px] bg-bg-elevated" style={{ aspectRatio: aspect }}>
            {steps.map((s, i) => (
              <div
                key={i}
                data-still-final={i === 0 ? "" : undefined}
                className="absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out-quint)]"
                style={{ opacity: i === active ? 1 : 0, transform: i === active ? "scale(1)" : "scale(1.04)" }}
              >
                <Media m={s.media} className="size-full object-cover" />
              </div>
            ))}
            <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-line" aria-hidden />
          </div>
        </div>
      </div>

      <div className={cn("cws-story-text", mediaSide === "left" ? "md:order-2" : "md:order-1")}>
        {steps.map((s, i) => (
          <article
            key={i}
            ref={register(i)}
            data-step={i}
            className="flex flex-col justify-center py-14 md:min-h-[85svh] md:py-0"
          >
            <div className="cws-story-inline mb-8 overflow-clip rounded-[22px] md:hidden" style={{ aspectRatio: aspect }}>
              <Media m={s.media} className="size-full object-cover" />
            </div>
            <div data-still-final="" className={cn("transition-opacity duration-700 md:max-w-[30rem]", i === active ? "md:opacity-100" : "md:opacity-35")}>
              {counters && (
                <p className="eyebrow mb-6">
                  {pad(i)} <span className="text-muted">/ {pad(steps.length - 1)}</span>
                </p>
              )}
              {s.eyebrow && <p className="mb-3 text-sm text-accent">{s.eyebrow}</p>}
              <h3 className="font-display text-h2 text-fg">{s.title}</h3>
              {s.body && <div className="mt-6 text-lede text-muted">{s.body}</div>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
