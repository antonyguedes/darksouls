"use client";

import { type MouseEvent, type ReactNode, useEffect, useState } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { cn } from "./_lib/cn";

export type NavLink = { label: string; href: string };

type Props = {
  /** wordmark text or an inline SVG mark */
  brand: ReactNode;
  brandHref?: string;
  links: NavLink[];
  cta?: NavLink;
  /**
   * split    = logo pill · links pill · CTA pill (floating, separated)
   * centered = links distributed symmetrically around a central logo (Grigoletto)
   * pill     = one glass pill: logo | links | CTA
   */
  variant?: "split" | "centered" | "pill";
  /** hide while scrolling down, show on scroll up */
  hideOnScroll?: boolean;
  labels?: { open: string; close: string; menu: string };
  className?: string;
};

/** Floating glass navigation with a full-screen mobile menu (scroll lock, Esc, focusable). */
export function FloatingGlassNav({
  brand,
  brandHref = "/",
  links,
  cta,
  variant = "split",
  hideOnScroll = false,
  labels = { open: "Open menu", close: "Close menu", menu: "Menu" },
  className,
}: Props) {
  const { lenis, scrollTo } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      if (hideOnScroll) setHidden(y > 240 && y > last + 2 ? true : y < last - 2 ? false : (h) => h);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hideOnScroll]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.documentElement.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, lenis]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setOpen(false);
    requestAnimationFrame(() => scrollTo(href, { offset: -24 }));
  };

  const linkCls = "relative px-3 py-2 text-[0.86rem] tracking-[-0.01em] text-fg/80 transition-colors hover:text-fg after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100";
  const Brand = (
    <a href={brandHref} className="inline-flex min-h-11 min-w-11 items-center justify-center font-display text-[1.35rem] leading-none tracking-[-0.03em] text-fg" aria-label={typeof brand === "string" ? brand : undefined}>
      {brand}
    </a>
  );
  const Cta = cta && (
    <a href={cta.href} onClick={(e) => go(e, cta.href)} className="inline-flex h-10 items-center rounded-full bg-fg px-5 text-[0.86rem] font-medium text-bg transition-transform hover:scale-[1.03] active:scale-[0.97]">
      {cta.label}
    </a>
  );
  const Links = (list: NavLink[]) =>
    list.map((l) => (
      <a key={l.href + l.label} href={l.href} onClick={(e) => go(e, l.href)} className={linkCls}>
        {l.label}
      </a>
    ));
  const half = Math.ceil(links.length / 2);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 px-4 pt-4 transition-transform duration-500 ease-[var(--ease-out-expo)] md:px-6 md:pt-5",
          hidden && !open && "-translate-y-[130%]",
          className,
        )}
      >
        {/* desktop */}
        <nav aria-label="Primary" className="mx-auto hidden max-w-[88rem] md:block">
          {variant === "split" && (
            <div className="flex items-center justify-between gap-4">
              <div className={cn("flex h-12 items-center rounded-full px-5 transition-all", scrolled && "glass")}>{Brand}</div>
              <div className="glass flex h-12 items-center rounded-full px-2">{Links(links)}</div>
              <div className="flex h-12 items-center">{Cta}</div>
            </div>
          )}
          {variant === "centered" && (
            <div className={cn("grid h-14 grid-cols-[1fr_auto_1fr] items-center rounded-full px-3 transition-all duration-500", scrolled && "glass")}>
              <div className="flex items-center justify-start gap-1">{Links(links.slice(0, half))}</div>
              <div className="px-8">{Brand}</div>
              <div className="flex items-center justify-end gap-1">
                {Links(links.slice(half))}
                {Cta && <span className="ml-2">{Cta}</span>}
              </div>
            </div>
          )}
          {variant === "pill" && (
            <div className="flex justify-center">
              <div className="glass flex h-14 items-center gap-2 rounded-full pl-6 pr-2">
                {Brand}
                <span aria-hidden className="mx-3 h-5 w-px bg-line" />
                <div className="flex items-center">{Links(links)}</div>
                {Cta && <span aria-hidden className="mx-2 h-5 w-px bg-line" />}
                {Cta}
              </div>
            </div>
          )}
        </nav>

        {/* mobile bar */}
        <div className={cn("flex h-14 items-center justify-between rounded-full pl-5 pr-1.5 transition-all md:hidden", (scrolled || open) && "glass")}>
          {Brand}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="cws-mobile-menu"
            aria-label={open ? labels.close : labels.open}
            className="grid size-11 place-items-center rounded-full bg-fg/10 text-fg"
          >
            <span className="relative block h-3 w-4">
              <span className={cn("absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300", open && "translate-y-1.5 rotate-45")} />
              <span className={cn("absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-300", open && "-translate-y-[5px] -rotate-45")} />
            </span>
          </button>
        </div>
      </header>

      {/* mobile menu */}
      <div
        id="cws-mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-end bg-bg/96 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-28 backdrop-blur-xl transition-[opacity,visibility] duration-500 md:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <p className="eyebrow mb-6">{labels.menu}</p>
        <ul className="space-y-1">
          {links.map((l, i) => (
            <li key={l.href + l.label} className="overflow-hidden">
              <a
                href={l.href}
                onClick={(e) => go(e, l.href)}
                className={cn(
                  "block font-display text-[2.6rem] leading-[1.15] tracking-[-0.03em] text-fg transition-transform duration-700 ease-[var(--ease-out-expo)]",
                  open ? "translate-y-0" : "translate-y-full",
                )}
                style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        {cta && (
          <a href={cta.href} onClick={(e) => go(e, cta.href)} className="mt-10 inline-flex h-14 items-center justify-center rounded-full bg-fg text-base font-medium text-bg">
            {cta.label}
          </a>
        )}
      </div>
    </>
  );
}
