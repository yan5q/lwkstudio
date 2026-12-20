/**
 * Sentence-filter chip (brand manual 04.3): a square accent chip with the service tile on
 * the left and a chevron on the right; the chip IS the field. Under it sits a real
 * <select>, so keyboard, screen readers and the phone's own picker all just work.
 * Changing the value swaps the word with a 160ms crossfade.
 */
import { ChevronDown } from "lucide-react";
import { iconProps, kit, type KitIcon } from "@/components/brand";
import type { Accent } from "@/data/site";

export interface ChipOption {
  id: string;
  label: string;
  /** Overrides the chip's accent while this option is picked (service chips follow the service). */
  accent?: Accent;
  icon?: KitIcon;
}

export function ChipSelect({
  id,
  label,
  value,
  options,
  onChange,
  accent,
  icon,
}: {
  id: string;
  /** Accessible name, e.g. "Co potřebujete". */
  label: string;
  value: string;
  options: ChipOption[];
  onChange: (id: string) => void;
  accent: Accent;
  icon: KitIcon;
}) {
  const current = options.find((o) => o.id === value) ?? options[0];
  const a = current.accent ?? accent;
  const I = kit[current.icon ?? icon];
  return (
    <span className={`brief-chip bg-tile-${a} ${a === "cobalt" ? "text-paper" : "text-charcoal"}`}>
      <span className="brief-chip-tile" aria-hidden="true">
        <I {...iconProps} strokeWidth={2.5} />
      </span>
      <span key={current.id} className="brief-chip-word">{current.label}</span>
      <ChevronDown {...iconProps} className="brief-chip-chev" aria-hidden="true" />
      <select
        id={id}
        aria-label={label}
        value={current.id}
        onChange={(e) => onChange(e.target.value)}
        className="brief-chip-select"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </span>
  );
}

export function ChipStyles() {
  return (
    <style>{`
      .brief-sentence { font-family: var(--font-display); font-weight: 600; letter-spacing: -0.025em;
        font-size: clamp(1.625rem, 3.2vw, 2.75rem); line-height: 1.5; color: var(--fg); }
      .brief-chip { position: relative; display: inline-flex; align-items: center; gap: .28em;
        padding: .06em .22em .06em .1em; margin: .06em 0; line-height: 1.15; vertical-align: baseline;
        transition: background-color 160ms var(--ease-out), transform 160ms var(--ease-out); white-space: nowrap; }
      .brief-chip:active { transform: scale(.97); }
      .brief-chip:has(select:focus-visible) { outline: 2px solid var(--fg); outline-offset: 3px; }
      .brief-chip-tile { display: inline-flex; align-items: center; justify-content: center;
        width: .9em; height: .9em; background: var(--charcoal); color: var(--paper); flex-shrink: 0; }
      .brief-chip-tile svg { width: .5em; height: .5em; }
      .brief-chip-chev { width: .5em; height: .5em; flex-shrink: 0; }
      .brief-chip-word { animation: brief-word 160ms var(--ease-out); }
      @keyframes brief-word { from { opacity: 0; } }
      .brief-chip-select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer;
        appearance: none; font-size: 16px; border: 0; }
      @media (prefers-reduced-motion: reduce) { .brief-chip:active { transform: none; } }
    `}</style>
  );
}
