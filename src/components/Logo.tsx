/**
 * Lowkey logos (brand manual 01). The letterforms are drawn, never typed,
 * so they are always the supplied files (public/brand/*.svg), painted with
 * currentColor through a CSS mask. Never stretch, rotate, outline or put a gradient inside.
 */
import type { CSSProperties } from "react";

const LOGOS = {
  wordmark: { src: "/brand/lowkey-wordmark.svg", ratio: 2358.79 / 553.73, alt: "lowkey" },
  lockupA: { src: "/brand/lwk-studio-lockup-a.svg", ratio: 1559.81 / 539.99, alt: "lwk studio" },
  lockupB: { src: "/brand/lwk-studio-lockup-b.svg", ratio: 839.86 / 333.66, alt: "lwk studio" },
  monogram: { src: "/brand/lwk-monogram.svg", ratio: 390.76 / 148.88, alt: "lwk" },
} as const;

export type LogoVariant = keyof typeof LOGOS;

interface LogoProps {
  variant?: LogoVariant;
  /** Height in px. Minimums: wordmark 80px wide, lockup A 120px wide, lockup B 64px, monogram 24px tile. */
  height?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name; pass "" when a parent link already names it. */
  title?: string;
}

export function Logo({ variant = "wordmark", height = 28, className = "", style, title }: LogoProps) {
  const logo = LOGOS[variant];
  const width = Math.round(height * logo.ratio);
  const label = title ?? logo.alt;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        width,
        height,
        WebkitMaskImage: `url(${logo.src})`,
        maskImage: `url(${logo.src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
        ...style,
      }}
    />
  );
}

/** Monogram on a square accent tile with 15% padding (favicon, avatars). */
export function MonogramTile({
  size = 48,
  tone = "charcoal",
  round = false,
  className = "",
}: {
  size?: number;
  tone?: "charcoal" | "tomato" | "butter" | "cobalt" | "pool" | "apricot" | "bubblegum";
  round?: boolean;
  className?: string;
}) {
  const ink = tone === "charcoal" || tone === "cobalt" ? "text-paper" : "text-charcoal";
  const inner = size * 0.7;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-tile-${tone} ${ink} ${round ? "rounded-full" : ""} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Logo variant="monogram" height={inner / LOGOS.monogram.ratio} title="" />
    </span>
  );
}
