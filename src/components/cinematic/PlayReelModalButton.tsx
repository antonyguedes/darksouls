"use client";

import { useEffect, useRef, useState } from "react";
import { CircularTextBadge } from "./CircularTextBadge";
import { cn } from "./_lib/cn";

type Props = {
  /** reel MP4 (with sound is fine: it plays only after a click) */
  src: string;
  poster?: string;
  /** ring text (default "Play reel") */
  label?: string;
  /** px (default 128) */
  size?: number;
  /** dialog accessible name */
  title?: string;
  closeLabel?: string;
  className?: string;
};

/** Circular "Play reel" button (rotating text ring) that opens a fullscreen video dialog. */
export function PlayReelModalButton({ src, poster, label = "Play reel", size = 128, title = "Showreel", closeLabel = "Close", className }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      videoRef.current?.play().catch(() => {});
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      videoRef.current?.pause();
      setOpen(false);
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("group grid place-items-center rounded-full text-fg", className)}
        aria-haspopup="dialog"
        aria-label={label}
      >
        <CircularTextBadge text={label} size={size} speed={20}>
          <span className="glass grid size-full place-items-center rounded-full transition-colors group-hover:bg-fg group-hover:text-bg">
            <svg viewBox="0 0 24 24" className="ml-[6%] size-[40%]" fill="currentColor" aria-hidden>
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
          </span>
        </CircularTextBadge>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={title}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-black/95 p-0 text-fg backdrop:bg-black/80 open:animate-[cws-pop_0.6s_var(--ease-out-expo)]"
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
      >
        <div className="relative grid size-full place-items-center p-4 md:p-10">
          <video ref={videoRef} src={open ? src : undefined} poster={poster} controls playsInline className="max-h-full w-full max-w-[1600px] rounded-2xl bg-black object-contain" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="glass absolute right-4 top-4 grid size-11 place-items-center rounded-full md:right-8 md:top-8"
            aria-label={closeLabel}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  );
}
