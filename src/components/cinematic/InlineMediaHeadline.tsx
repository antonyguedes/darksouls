import { type CSSProperties, type ElementType, Fragment } from "react";
import { cn } from "./_lib/cn";

export type InlineMedia = {
  media: string;
  type?: "image" | "video";
  /** poster for video pills */
  poster?: string;
  alt?: string;
  shape?: "pill" | "circle" | "rounded";
  /** width in em (default 1.7 pill / 0.9 circle) */
  width?: number;
};
export type HeadlineSegment = string | InlineMedia | { br: true };

type Props = {
  /** e.g. ["Bloom", { media: "/img/rose.jpg" }, "editorial", { br: true }, "*studio*"] — *word* = accent */
  segments: HeadlineSegment[];
  as?: ElementType;
  delay?: number;
  stagger?: number;
  accentClassName?: string;
  className?: string;
};

/**
 * Display headline with image/video pills set INSIDE the line (Grigoletto "Bloom Editorial").
 * Words rise from masks and the pills expand from zero width on reveal.
 */
export function InlineMediaHeadline({ segments, as: Tag = "h1", delay = 0, stagger = 70, accentClassName = "cws-accent font-display italic text-muted", className }: Props) {
  let i = 0;

  return (
    <Tag
      className={cn("cws-words", className)}
      data-observe=""
      style={{ "--cws-delay": `${delay}s`, "--cws-stagger": `${stagger}ms` } as CSSProperties}
    >
      <span>
        {segments.map((seg, si) => {
          if (typeof seg === "object" && "br" in seg) return <br key={si} />;
          if (typeof seg === "string") {
            return (
              <Fragment key={si}>
                {seg
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((word, wi) => {
                    const accent = /^\*.*\*[.,!?;:]*$/.test(word);
                    const idx = i++;
                    return (
                      <Fragment key={wi}>
                        <span className="cws-w">
                          <span className={cn("cws-wi", accent && accentClassName)} style={{ "--i": idx } as CSSProperties}>
                            {word.replace(/\*/g, "")}
                          </span>
                        </span>{" "}
                      </Fragment>
                    );
                  })}
              </Fragment>
            );
          }
          const shape = seg.shape ?? "pill";
          const width = seg.width ?? (shape === "circle" ? 0.9 : 1.7);
          const idx = i++;
          return (
            <Fragment key={si}>
              <span
                className={cn(
                  "cws-media relative mx-[0.06em] inline-block h-[0.82em] overflow-clip align-[-0.08em]",
                  shape === "rounded" ? "rounded-[0.18em]" : "rounded-full",
                )}
                style={{ "--mw": `${width}em`, "--i": idx } as CSSProperties}
                aria-hidden
              >
                {seg.type === "video" ? (
                  <video
                    className="absolute inset-0 size-full object-cover"
                    src={seg.media}
                    poster={seg.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="absolute inset-0 size-full object-cover" src={seg.media} alt="" loading="eager" decoding="async" />
                )}
              </span>{" "}
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}
