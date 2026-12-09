"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "./_lib/cn";
import { isQaMode, prefersReducedMotion } from "./_lib/mode";

export type Scrim = "none" | "bottom" | "top" | "left" | "right" | "radial" | "full" | "cinema";

type Props = {
  /** H.264 MP4 (plays everywhere). */
  src: string;
  /** Optional VP9/AV1 WebM, offered first when present. */
  webm?: string;
  /** Lighter or portrait cut for ≤767px. */
  mobileSrc?: string;
  /** First frame as JPG/WebP: shown instantly, is the LCP, and is the reduced-motion fallback. */
  poster?: string;
  /** Describe the footage only if it carries meaning; otherwise it is decorative. */
  alt?: string;
  objectPosition?: string;
  mobileObjectPosition?: string;
  /** Text protection. Combine: ["top", "bottom"]. */
  scrim?: Scrim | Scrim[];
  /** 0..1 (default 0.7) */
  scrimStrength?: number;
  /** The colour the video melts into (use the clip's edge_color from media-library). Default var(--bg). */
  edgeColor?: string;
  /** Scale 1.06 → 1 over 1.8s once the video is ready. */
  settle?: boolean;
  /** "fade": dips opacity into edgeColor around the loop point to hide a visible seam.
   *  "once": plays a single time and holds the last frame (establishing shots, camera push-ins). */
  loop?: "native" | "fade" | "once";
  height?: "screen" | "tall" | "auto";
  /** Framed variant: the media sits in a rounded inset frame. */
  inset?: boolean;
  /** WCAG 2.2.2: a discreet pause/play toggle (default true). */
  pauseControl?: boolean;
  labels?: { pause: string; play: string };
  className?: string;
  contentClassName?: string;
  children?: ReactNode;
};

const SCRIMS: Record<Exclude<Scrim, "none">, string> = {
  bottom:
    "linear-gradient(to top, var(--edge) 0%, color-mix(in oklab, var(--edge) 72%, transparent) 20%, color-mix(in oklab, var(--edge) 25%, transparent) 45%, transparent 65%)",
  top: "linear-gradient(to bottom, color-mix(in oklab, var(--edge) 78%, transparent) 0%, color-mix(in oklab, var(--edge) 30%, transparent) 16%, transparent 34%)",
  left: "linear-gradient(to right, var(--edge) 0%, color-mix(in oklab, var(--edge) 70%, transparent) 26%, color-mix(in oklab, var(--edge) 20%, transparent) 50%, transparent 68%)",
  right:
    "linear-gradient(to left, var(--edge) 0%, color-mix(in oklab, var(--edge) 70%, transparent) 26%, color-mix(in oklab, var(--edge) 20%, transparent) 50%, transparent 68%)",
  radial:
    "radial-gradient(ellipse 60% 55% at 50% 52%, color-mix(in oklab, var(--edge) 62%, transparent) 0%, color-mix(in oklab, var(--edge) 25%, transparent) 55%, transparent 80%)",
  full: "linear-gradient(color-mix(in oklab, var(--edge) 55%, transparent), color-mix(in oklab, var(--edge) 55%, transparent))",
  cinema:
    "linear-gradient(to bottom, color-mix(in oklab, var(--edge) 85%, transparent) 0%, transparent 22%, transparent 70%, var(--edge) 100%)",
};

const HEIGHT = { screen: "min-h-[100svh]", tall: "min-h-[118svh]", auto: "" } as const;

/**
 * Full-bleed looping background video with poster, scrims, settle-in and a pause toggle.
 * The video is decorative motion: it never transitions in CSS itself; wrappers do.
 */
export function HeroVideoStage({
  src,
  webm,
  mobileSrc,
  poster,
  alt,
  objectPosition = "50% 50%",
  mobileObjectPosition,
  scrim = "bottom",
  scrimStrength = 0.7,
  edgeColor = "var(--bg)",
  settle = true,
  loop = "native",
  height = "screen",
  inset = false,
  pauseControl = true,
  labels = { pause: "Pause background video", play: "Play background video" },
  className,
  contentClassName,
  children,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [sources, setSources] = useState<{ src: string; type: string }[] | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);

  // Pick sources on the client (never download both cuts).
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const mp4 = mobile && mobileSrc ? mobileSrc : src;
    const list = [{ src: mp4, type: "video/mp4" }];
    if (webm && !(mobile && mobileSrc)) list.unshift({ src: webm, type: "video/webm" });
    setSources(list);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if ((prefersReducedMotion() && !isQaMode()) || saveData) {
      userPaused.current = true;
      setPaused(true);
    }
  }, [src, webm, mobileSrc]);

  // Play only while on screen and visible; respect the user's pause.
  useEffect(() => {
    const v = videoRef.current;
    const el = sectionRef.current;
    if (!v || !el || !sources) return;
    let onScreen = true;
    const sync = () => {
      if (userPaused.current || !onScreen || document.visibilityState !== "visible") v.pause();
      // "once": never restart a finished establishing shot (play() on an ended video would jump-cut to frame 0)
      else if (!(loop === "once" && v.ended)) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [sources, loop]);

  // Seam-hiding fade around the loop point.
  useEffect(() => {
    if (loop !== "fade" || !sources) return;
    const v = videoRef.current;
    const f = fadeRef.current;
    if (!v || !f) return;
    const FADE = 0.45;
    let raf = 0;
    const step = () => {
      if (v.duration && !v.paused) {
        const t = v.currentTime;
        f.style.opacity = String(Math.max(0, Math.min(1, t / FADE, (v.duration - t) / FADE)));
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [loop, sources]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    userPaused.current = !userPaused.current;
    setPaused(userPaused.current);
    if (userPaused.current) v.pause();
    else v.play().catch(() => {});
  };

  const scrims = (Array.isArray(scrim) ? scrim : [scrim]).filter((s): s is Exclude<Scrim, "none"> => s !== "none");
  const mediaStyle = {
    "--op": objectPosition,
    "--op-m": mobileObjectPosition ?? objectPosition,
  } as CSSProperties;
  const objectCls = "absolute inset-0 size-full object-cover [object-position:var(--op)] max-md:[object-position:var(--op-m)]";

  return (
    <section
      ref={sectionRef}
      className={cn("relative isolate w-full overflow-clip", HEIGHT[height], inset && "p-3 md:p-5", className)}
      style={{ "--edge": edgeColor, backgroundColor: edgeColor } as CSSProperties}
    >
      <div
        className={cn("absolute -z-10 overflow-clip", inset ? "inset-3 rounded-[28px] md:inset-5 md:rounded-[36px]" : "inset-0")}
        style={mediaStyle}
      >
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" aria-hidden className={objectCls} fetchPriority="high" decoding="async" />
        )}
        <div
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: ready ? 1 : 0 }}
          data-still-final={ready ? "" : undefined}
        >
          <div ref={fadeRef} className="absolute inset-0">
            <div
              className="absolute inset-0"
              style={{
                transform: settle && !ready ? "scale(1.06)" : "scale(1)",
                transition: settle ? "transform 1.8s var(--ease-out-quint)" : undefined,
              }}
            >
              {sources && (
                <video
                  ref={videoRef}
                  className={objectCls}
                  muted
                  playsInline
                  loop={loop !== "once"}
                  preload="auto"
                  disablePictureInPicture
                  poster={poster}
                  aria-hidden={alt ? undefined : true}
                  aria-label={alt}
                  onLoadedData={() => setReady(true)}
                >
                  {sources.map((s) => (
                    <source key={s.src} src={s.src} type={s.type} />
                  ))}
                </video>
              )}
            </div>
          </div>
        </div>
        {scrims.map((s) => (
          <div key={s} aria-hidden className="pointer-events-none absolute inset-0" style={{ background: SCRIMS[s], opacity: scrimStrength }} />
        ))}
      </div>

      <div className={cn("relative z-10", height !== "auto" && "min-h-[inherit]", contentClassName)}>{children}</div>

      {pauseControl && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          aria-label={paused ? labels.play : labels.pause}
          className={cn(
            "glass absolute bottom-5 right-5 z-20 grid size-11 place-items-center rounded-full text-fg/80 transition hover:text-fg md:bottom-7 md:right-7",
            inset && "bottom-8 right-8 md:bottom-10 md:right-10",
          )}
        >
          {paused ? (
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
              <path d="M4 2.5v11l9-5.5z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
              <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
            </svg>
          )}
        </button>
      )}
    </section>
  );
}
