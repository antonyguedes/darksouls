"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "./_lib/cn";
import { ScrollTrigger } from "./_lib/gsap";
import { isStill } from "./_lib/mode";

export type FrameCaption = {
  /** scroll progress 0..1 where the caption fades in */
  from: number;
  /** scroll progress 0..1 where it fades out (use 1.01 to keep the last one) */
  to: number;
  eyebrow?: string;
  title: string;
  body?: string;
  align?: "left" | "center" | "right" | "bottom-left" | "bottom-right";
};

type Props = {
  /** e.g. "/frames/hero/frame_{i}.webp" — {i} is replaced by the zero-padded index. */
  urlPattern: string;
  count: number;
  /** first index in the file names (default 1, as ffmpeg numbers them) */
  start?: number;
  /** zero padding of {i} (default 4 → 0001) */
  pad?: number;
  /** pinned scroll length in viewport heights (default 3 = 300vh) */
  scrollLength?: number;
  fit?: "cover" | "contain";
  /** canvas background (letterbox colour for "contain") */
  background?: string;
  /** frame index shown in still mode (default: middle) */
  staticFrame?: number;
  captions?: FrameCaption[];
  /** add a bottom fade into the page background */
  fadeOut?: boolean;
  className?: string;
  children?: ReactNode;
};

const ALIGN: Record<NonNullable<FrameCaption["align"]>, string> = {
  left: "left-[6vw] top-1/2 -translate-y-1/2 text-left max-w-[34rem]",
  center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center max-w-[46rem]",
  right: "right-[6vw] top-1/2 -translate-y-1/2 text-right max-w-[34rem]",
  "bottom-left": "left-[6vw] bottom-[12vh] text-left max-w-[34rem]",
  "bottom-right": "right-[6vw] bottom-[12vh] text-right max-w-[34rem]",
};

/** Apple-style scroll-scrubbed image sequence drawn on a sticky canvas. */
export function FrameSequenceCanvas({
  urlPattern,
  count,
  start = 1,
  pad = 4,
  scrollLength = 3,
  fit = "cover",
  background = "var(--bg)",
  staticFrame,
  captions = [],
  fadeOut = true,
  className,
  children,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [still, setStill] = useState(false);

  useEffect(() => setStill(isStill()), []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const stillMode = isStill();
    const url = (i: number) => urlPattern.replace("{i}", String(i + start).padStart(pad, "0"));
    const imgs: (HTMLImageElement | undefined)[] = new Array(count);
    const loaded: boolean[] = new Array(count).fill(false);
    let target = 0;
    let current = 0;
    let drawn = -1;
    let raf = 0;
    let disposed = false;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      drawn = -1;
    };

    const nearestLoaded = (i: number) => {
      for (let d = 0; d < count; d++) {
        if (i - d >= 0 && loaded[i - d]) return i - d;
        if (i + d < count && loaded[i + d]) return i + d;
      }
      return -1;
    };

    const draw = (i: number) => {
      const k = nearestLoaded(i);
      if (k < 0 || k === drawn) return;
      const img = imgs[k]!;
      const cw = canvas.width;
      const ch = canvas.height;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      const cover = fit === "cover";
      let dw: number;
      let dh: number;
      if (cover ? ir > cr : ir < cr) {
        dh = ch;
        dw = ch * ir;
      } else {
        dw = cw;
        dh = cw / ir;
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      drawn = k;
    };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        if (imgs[i]) return resolve();
        const img = new Image();
        img.decoding = "async";
        img.src = url(i);
        imgs[i] = img;
        img
          .decode()
          .then(() => {
            loaded[i] = true;
            if (!disposed && Math.abs(i - Math.round(current * (count - 1))) <= 2) draw(Math.round(current * (count - 1)));
          })
          .catch(() => {})
          .finally(() => resolve());
      });

    // progressive order: first, then coarse-to-fine strides
    const order: number[] = [];
    const seen = new Set<number>();
    const push = (i: number) => {
      if (i >= 0 && i < count && !seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    };
    const first = stillMode ? (staticFrame ?? Math.floor(count / 2)) : 0;
    push(first);
    for (const stride of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += stride) push(i);

    const pump = async () => {
      const queue = [...order];
      const worker = async () => {
        while (queue.length && !disposed) await load(queue.shift()!);
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    };

    size();
    const ro = new ResizeObserver(() => {
      size();
      draw(Math.round(current * (count - 1)));
    });
    ro.observe(canvas);

    if (stillMode) {
      load(first).then(() => draw(first));
      return () => {
        disposed = true;
        ro.disconnect();
      };
    }

    // Start loading the rest only when the section approaches the viewport.
    load(0).then(() => draw(0));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          pump();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(section);

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        target = self.progress;
      },
    });

    const tick = () => {
      current += (target - current) * 0.18;
      if (Math.abs(target - current) < 0.0005) current = target;
      draw(Math.round(current * (count - 1)));
      captions.forEach((c, i) => {
        const el = captionRefs.current[i];
        if (!el) return;
        const fadeIn = Math.min(1, Math.max(0, (current - c.from) / 0.05));
        const fadeOutP = Math.min(1, Math.max(0, (c.to - current) / 0.05));
        const o = Math.min(fadeIn, fadeOutP);
        el.style.opacity = String(o);
        el.style.setProperty("--cap-y", `${(1 - o) * 24}px`);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      st.kill();
      io.disconnect();
      ro.disconnect();
    };
  }, [urlPattern, count, start, pad, fit, staticFrame, captions]);

  return (
    <section
      ref={sectionRef}
      className={cn("relative w-full", className)}
      style={{ height: still ? "auto" : `${scrollLength * 100}svh`, background }}
    >
      <div data-stateful="" className={cn("relative h-[100svh] w-full overflow-clip", !still && "sticky top-0")}>
        <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden />
        {fadeOut && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[28vh]"
            style={{ background: "linear-gradient(to top, var(--bg), transparent)" }}
          />
        )}
        {!still &&
          captions.map((c, i) => (
            <div
              key={`${c.title}-${i}`}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className={cn("absolute z-10 px-5", ALIGN[c.align ?? "bottom-left"])}
              style={{ opacity: 0, transform: "translateY(var(--cap-y, 24px))" }}
            >
              {c.eyebrow && <p className="eyebrow mb-4">{c.eyebrow}</p>}
              <h3 className="font-display text-h2 text-fg text-shadow-display">{c.title}</h3>
              {c.body && <p className="mt-4 text-lede text-fg/75 text-shadow-media">{c.body}</p>}
            </div>
          ))}
        {still && captions.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 z-10 grid gap-6 p-[6vw] md:grid-cols-3">
            {captions.map((c, i) => (
              <div key={`${c.title}-${i}`}>
                {c.eyebrow && <p className="eyebrow mb-3">{c.eyebrow}</p>}
                <h3 className="font-display text-h3 text-fg text-shadow-display">{c.title}</h3>
                {c.body && <p className="mt-2 text-sm text-fg/75">{c.body}</p>}
              </div>
            ))}
          </div>
        )}
        {children && <div className="absolute inset-0 z-10">{children}</div>}
      </div>
    </section>
  );
}
