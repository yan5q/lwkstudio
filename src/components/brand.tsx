/* eslint-disable react-refresh/only-export-components -- shared helpers live next to their components on purpose */
/**
 * Lowkey brand building blocks (brand manual v3). Use these instead of
 * one-off styles so every page reads as the same system.
 *
 *  - <Blinds/>        warm light through blinds (02.3), backgrounds only
 *  - <SplitButton/>   primary action, one per view (04.5)
 *  - <TicksButton/>   secondary action next to Split
 *  - <IndexLink/>     "[01] Práce ↗" links for lists, footers
 *  - <Tile/>          small square accent tile with an icon (service colour)
 *  - <Rebus/>         cap-height insert inside a display sentence (04.2)
 *  - <Eyebrow/>       "01.1  SECTION" mono label
 *  - icons            24px grid, 2px stroke, square caps, one colour (04.10)
 */
import type { ComponentType, ReactNode, CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Asterisk, Code2, Globe, MousePointer2, Sparkle, type LucideProps } from "lucide-react";
import type { Accent } from "@/data/site";

/* ------------------------------------------------------------------ layout */

/** 12 columns, 24px gutters, --page-max wide, --gutter margins. */
export const container = "mx-auto w-full max-w-(--page-max) px-(--gutter)";
/** Section rhythm on the 8px scale (64 / 104 / 168). */
export const sectionY = "py-16 sm:py-[104px] lg:py-[168px]";

/* ------------------------------------------------------------------- icons */

/** Lucide drawn to the manual: 2px stroke, square caps, mitred joins. */
export const iconProps: Partial<LucideProps> = { strokeWidth: 2, strokeLinecap: "square", strokeLinejoin: "miter" };

export function Icon({ as: Comp, size = 16, className = "" }: { as: ComponentType<LucideProps>; size?: number; className?: string }) {
  return <Comp size={size} {...iconProps} className={className} aria-hidden="true" />;
}

/** The kit from 04.2: arrow, asterisk, code, globe, cursor, sparkle. */
export const kit = {
  arrow: ArrowUpRight,
  asterisk: Asterisk,
  code: Code2,
  globe: Globe,
  cursor: MousePointer2,
  sparkle: Sparkle,
} as const;
export type KitIcon = keyof typeof kit;

/** Which kit icon belongs to which service colour. */
export const accentIcon: Record<Accent, KitIcon> = {
  tomato: "code",
  apricot: "sparkle",
  bubblegum: "asterisk",
  butter: "sparkle",
  pool: "cursor",
  cobalt: "globe",
};

/* -------------------------------------------------------------------- tile */

export function Tile({
  accent,
  icon,
  size = 22,
  className = "",
}: {
  accent: Accent | "charcoal";
  icon?: KitIcon;
  size?: number;
  className?: string;
}) {
  const I = kit[icon ?? (accent === "charcoal" ? "arrow" : accentIcon[accent])];
  return (
    <span className={`tile bg-tile-${accent} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <I size={Math.round(size * 0.62)} {...iconProps} />
    </span>
  );
}

/* ------------------------------------------------------------------- rebus */

/**
 * A cap-height insert on the text line. Never replaces a word the sentence needs.
 * shape: square | soft (18px radius) | pill; fill: an accent, "blinds" or "charcoal".
 */
export function Rebus({
  fill,
  icon,
  shape = "square",
  children,
}: {
  fill: Accent | "blinds" | "charcoal" | "tomato-deep";
  icon?: KitIcon;
  shape?: "square" | "soft" | "pill";
  children?: ReactNode;
}) {
  const I = icon ? kit[icon] : null;
  const shapeClass = shape === "soft" ? "rebus-soft" : shape === "pill" ? "rebus-pill" : "";
  if (fill === "blinds") {
    return (
      <span className={`rebus rebus-pill blinds`} aria-hidden="true">
        <span className="blinds-light" style={{ filter: "blur(4px)" }} />
      </span>
    );
  }
  const bg = fill === "tomato-deep" ? "bg-tomato-deep text-paper" : `bg-tile-${fill}`;
  return (
    <span className={`rebus ${shapeClass} ${bg}`} aria-hidden="true">
      {I && <I {...iconProps} strokeWidth={2.5} />}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ blinds */

/**
 * Warm light through blinds. 8–10 bands per screen height, each slid a little sideways.
 * `fade` blends it into the page (left = hero light from the right side).
 */
export function Blinds({
  bands = 9,
  fade = "left",
  animate = false,
  className = "",
  style,
}: {
  bands?: number;
  fade?: "left" | "bottom" | "none";
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const fadeClass = fade === "left" ? "blinds-fade-left" : fade === "bottom" ? "blinds-fade-bottom" : "";
  return (
    <div className={`blinds blinds-grain ${fadeClass} ${animate ? "blinds-animate" : ""} ${className}`} style={style} aria-hidden="true">
      <BlindsBands bands={bands} />
    </div>
  );
}

/** The slats: the same light in every band, each band shifted a little sideways. */
function BlindsBands({ bands }: { bands: number }) {
  return Array.from({ length: bands }, (_, i) => (
    <div
      key={i}
      className="blinds-band"
      style={{
        top: `${(i / bands) * 100}%`,
        height: `${100 / bands + 0.2}%`,
        ["--shift" as string]: `${bandShifts[i % bandShifts.length]}px`,
        ["--i" as string]: i,
      }}
    >
      <div className="blinds-light" style={{ top: `calc(${-i * 100}% - 48px)`, bottom: "auto", height: `calc(${bands * 100}% + 96px)` }} />
    </div>
  ));
}
const bandShifts = [0, -14, 8, -6, 16, -10, 4, -16, 10, -4, 12, -8];


/* ----------------------------------------------------------------- buttons */

type LinkLike = { to?: string; href?: string; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean };

function Action({
  to,
  href,
  onClick,
  type = "button",
  disabled,
  className,
  children,
  ariaLabel,
}: LinkLike & { className: string; children: ReactNode; ariaLabel?: string }) {
  if (to) return <Link to={to} className={className} aria-label={ariaLabel}>{children}</Link>;
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a href={href} className={className} aria-label={ariaLabel} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={className} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/** Primary action: charcoal label + lead-accent arrow tile, 3px gap. One per view. */
export function SplitButton({ children, className = "", ...rest }: LinkLike & { children: ReactNode; className?: string }) {
  return (
    <Action {...rest} className={`btn-split ${className}`}>
      <span className="btn-split-label"><span className="btn-text">{children}</span></span>
      <span className="btn-split-tile" aria-hidden="true">
        <ArrowUpRight size={18} {...iconProps} className="btn-split-arrow" />
      </span>
    </Action>
  );
}

/** Secondary action: corner ticks that close into a frame on hover. */
export function TicksButton({ children, className = "", ...rest }: LinkLike & { children: ReactNode; className?: string }) {
  return (
    <Action {...rest} className={`btn-ticks ${className}`}>
      <span className="btn-text">{children}</span>
    </Action>
  );
}

/** "[01] Práce ↗" */
export function IndexLink({
  n,
  children,
  className = "",
  ...rest
}: LinkLike & { n?: number | string; children: ReactNode; className?: string }) {
  return (
    <Action {...rest} className={`idx-link ${className}`}>
      {n !== undefined && <span className="idx-num tabular">[{typeof n === "number" ? String(n).padStart(2, "0") : n}]</span>}
      <span>{children}</span>
      <ArrowUpRight size={14} {...iconProps} className="idx-arrow" aria-hidden="true" />
    </Action>
  );
}

/* ------------------------------------------------------------------ labels */

/** "01.1  PRIMARY LOGO": number in accent text, label in stone mono. */
export function Eyebrow({ n, children, className = "" }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`label flex items-baseline gap-3 ${className}`}>
      {n && <span className="label-num tabular">{n}</span>}
      <span>{children}</span>
    </p>
  );
}

/** Small mono tag on an accent (service tags on cards). */
export function Tag({ accent, children }: { accent: Accent | "charcoal" | "line"; children: ReactNode }) {
  const bg = accent === "line" ? "border border-line text-muted-foreground" : `bg-tile-${accent}`;
  return <span className={`chip-tag ${bg}`}>{children}</span>;
}

/**
 * The Fade (04.1): the wordmark stacked so the descenders touch, Tomato → Cobalt
 * interpolated in OKLCH. A pattern, not the logo; use it as a quiet graphic.
 */
export function Fade({ rows = 5, height = 40, reverse = false, className = "" }: { rows?: number; height?: number; reverse?: boolean; className?: string }) {
  const steps = ["#FF4F2B", "#EF3681", "#C83CBE", "#8F49E6", "#3A57F5"];
  const colors = Array.from({ length: rows }, (_, i) => {
    const t = rows === 1 ? 0 : i / (rows - 1);
    const a = steps[Math.min(steps.length - 1, Math.floor(t * (steps.length - 1)))];
    return `color-mix(in oklch, ${a} 100%, ${steps[Math.min(steps.length - 1, Math.ceil(t * (steps.length - 1)))]} 0%)`;
  });
  if (reverse) colors.reverse();
  return (
    <div className={`flex flex-col ${className}`} aria-hidden="true" style={{ gap: 0 }}>
      {colors.map((c, i) => (
        <span
          key={i}
          className="block bg-current"
          style={{
            color: c,
            height,
            width: Math.round(height * (2358.79 / 553.73)),
            marginTop: i === 0 ? 0 : -height * 0.2,
            WebkitMaskImage: "url(/brand/lowkey-wordmark.svg)",
            maskImage: "url(/brand/lowkey-wordmark.svg)",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }}
        />
      ))}
    </div>
  );
}
