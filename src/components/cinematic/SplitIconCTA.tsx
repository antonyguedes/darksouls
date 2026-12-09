import type { ReactNode } from "react";
import { cn } from "./_lib/cn";

type Icon = "arrow-right" | "arrow-up-right" | "play" | "plus" | "download";

type Props = {
  label: string;
  href?: string;
  /** solid = inverse fill (fg on bg); accent = accent fill; glass (light translucent); glass-dark (for bright video); outline */
  variant?: "solid" | "accent" | "glass" | "glass-dark" | "outline";
  /** icon box shape: circle (default) or square (crisp, tech) */
  shape?: "circle" | "square";
  icon?: Icon;
  size?: "md" | "lg";
  type?: "button" | "submit";
  /** custom icon node (overrides `icon`) */
  iconNode?: ReactNode;
  external?: boolean;
  className?: string;
};

const ICONS: Record<Icon, ReactNode> = {
  "arrow-right": <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-up-right": <path d="M7 17 17 7M9 7h8v8" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  plus: <path d="M12 5v14M5 12h14" />,
  download: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />,
};

const SKIN = {
  solid: { cap: "bg-fg text-bg", box: "bg-fg text-bg" },
  accent: { cap: "bg-accent text-accent-ink", box: "bg-accent text-accent-ink" },
  glass: { cap: "glass text-fg", box: "glass text-fg" },
  "glass-dark": { cap: "glass-strong text-fg", box: "glass-strong text-fg" },
  outline: { cap: "text-fg ring-1 ring-inset ring-fg/25 hover:ring-fg/50", box: "text-fg ring-1 ring-inset ring-fg/25" },
};

/**
 * Split pill CTA (Grigoletto): a text capsule + a separate circular/square icon box.
 * Hover: the label rolls, the arrow turns -45° (→) or nudges (↗). Server component.
 */
export function SplitIconCTA({
  label,
  href,
  variant = "solid",
  shape = "circle",
  icon = "arrow-right",
  size = "md",
  type = "button",
  iconNode,
  external,
  className,
}: Props) {
  const h = size === "lg" ? "h-14" : "h-12";
  const box = size === "lg" ? "size-14" : "size-12";
  const skin = SKIN[variant];
  const inner = (
    <>
      <span className={cn("inline-flex items-center rounded-full font-medium tracking-[-0.01em]", h, size === "lg" ? "px-8 text-base" : "px-6 text-[0.95rem]", skin.cap)}>
        <span className="relative block overflow-hidden">
          <span
            data-label={label}
            className="relative block transition-transform duration-500 ease-[var(--ease-out-expo)] after:absolute after:inset-x-0 after:top-full after:content-[attr(data-label)] group-hover:-translate-y-full"
          >
            {label}
          </span>
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "grid place-items-center transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5",
          box,
          shape === "circle" ? "rounded-full" : "rounded-[14px]",
          skin.box,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className={cn(
            "size-[42%] transition-transform duration-500 ease-[var(--ease-out-expo)]",
            icon === "arrow-right" && "group-hover:-rotate-45",
            icon === "arrow-up-right" && "group-hover:translate-x-[2px] group-hover:-translate-y-[2px]",
            icon === "plus" && "group-hover:rotate-90",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {iconNode ?? ICONS[icon]}
        </svg>
      </span>
    </>
  );
  const cls = cn("group inline-flex items-center gap-1 active:scale-[0.98] transition-transform", className);
  if (href) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} className={cls}>
      {inner}
    </button>
  );
}
