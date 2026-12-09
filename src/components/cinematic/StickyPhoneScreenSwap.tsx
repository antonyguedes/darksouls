"use client";

import type { ReactNode } from "react";
import { cn } from "./_lib/cn";
import { useActiveStep } from "./_lib/hooks";

export type PhoneScreen = { eyebrow?: string; title: string; body?: ReactNode; screen: string; alt?: string };

type Props = {
  screens: PhoneScreen[];
  /** accent glow behind the phone (default true) */
  glow?: boolean;
  className?: string;
};

function Phone({ children, className, stateful }: { children: ReactNode; className?: string; stateful?: boolean }) {
  return (
    <div data-stateful={stateful ? "" : undefined} className={cn("relative aspect-[9/19.5] rounded-[3rem] bg-[#0c0c0e] p-[0.7rem] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/12", className)}>
      <div className="relative size-full overflow-clip rounded-[2.4rem] bg-black">
        {children}
        <div aria-hidden className="absolute left-1/2 top-2.5 z-10 h-[1.6rem] w-[32%] -translate-x-1/2 rounded-full bg-black" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[3rem] ring-1 ring-inset ring-white/8" />
    </div>
  );
}

/**
 * App feature story: a sticky phone in the centre swaps screens (crossfade + lift) while the
 * matching headline scrolls by on the side. Mobile: phone + text per step.
 */
export function StickyPhoneScreenSwap({ screens, glow = true, className }: Props) {
  const { active, register } = useActiveStep(screens.length);
  const pad = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <section className={cn("container-cine relative", className)}>
      <div className="cws-phone-desktop hidden md:grid md:grid-cols-[1fr_auto_1fr] md:gap-[5vw]">
        <div>
          {screens.map((s, i) => (
            <article key={i} ref={register(i)} data-step={i} className="flex min-h-[90svh] flex-col justify-center text-right">
              <div data-still-final="" className={cn("ml-auto max-w-[26rem] transition-[opacity,transform] duration-700", i === active ? "opacity-100" : "translate-y-3 opacity-25")}>
                {s.eyebrow && <p className="eyebrow mb-5">{s.eyebrow}</p>}
                <h3 className="font-display text-h3 text-fg">{s.title}</h3>
                {s.body && <div className="mt-4 text-muted">{s.body}</div>}
              </div>
            </article>
          ))}
        </div>
        <div className="relative">
          <div className="sticky top-0 flex h-[100svh] items-center">
            {glow && (
              <div aria-hidden className="absolute left-1/2 top-1/2 h-[70%] w-[160%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[90px]" style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }} />
            )}
            <Phone className="relative w-[min(300px,24vw)]" stateful>
              {screens.map((s, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={s.screen}
                  alt={i === active ? (s.alt ?? s.title) : ""}
                  aria-hidden={i !== active}
                  data-still-final={i === 0 ? "" : undefined}
                  className="absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-quint)]"
                  style={{ opacity: i === active ? 1 : 0, transform: i === active ? "translateY(0) scale(1)" : i < active ? "translateY(-4%) scale(.98)" : "translateY(4%) scale(.98)" }}
                />
              ))}
            </Phone>
          </div>
        </div>
        <div>
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-4">
            <p className="font-display text-[clamp(3rem,6vw,5rem)] leading-none tracking-[-0.05em] text-fg/90" aria-hidden>
              {pad(active)}
            </p>
            <div className="flex gap-1.5" aria-hidden>
              {screens.map((_, i) => (
                <span key={i} className={cn("h-1 rounded-full bg-fg transition-all duration-500", i === active ? "w-8" : "w-2 opacity-30")} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="cws-phone-mobile space-y-20 md:hidden">
        {screens.map((s, i) => (
          <article key={i} className="flex flex-col items-center text-center">
            <Phone className="w-[min(240px,62vw)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.screen} alt={s.alt ?? s.title} className="absolute inset-0 size-full object-cover" loading="lazy" />
            </Phone>
            {s.eyebrow && <p className="eyebrow mb-3 mt-8">{s.eyebrow}</p>}
            <h3 className="font-display text-h3 text-fg">{s.title}</h3>
            {s.body && <div className="mt-3 max-w-[30rem] text-muted">{s.body}</div>}
          </article>
        ))}
      </div>
    </section>
  );
}
