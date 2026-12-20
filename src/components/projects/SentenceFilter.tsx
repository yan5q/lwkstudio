/**
 * The sentence filter (brand manual 04.3): a filter written as one sentence whose fields are
 * accent chips. Square chips, one accent each, a tile on the left, a chevron on the right.
 * Changing a chip swaps the word with a 160 ms crossfade; the list grows from its chip.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { iconProps } from "@/components/brand";
import type { Accent } from "@/data/site";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  /** Shorter text inside the list, if it differs from the sentence form. */
  listLabel?: string;
  accent: Accent;
  /** Content of the small tile: an icon or two letters. */
  tile: ReactNode;
  count?: number;
}

const fade = (el: HTMLElement | null, frames: Keyframe[], ms: number) => {
  if (!el || typeof el.animate !== "function") return;
  el.animate(frames, { duration: ms, easing: "cubic-bezier(.23,1,.32,1)" });
};

export function FilterChip<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: ChipOption<T>[];
  onChange(v: T): void;
  /** What the chip chooses, for screen readers ("Typ projektu"). */
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  // 160 ms crossfade when the word changes (not on first paint)
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    fade(word.current, [{ opacity: 0 }, { opacity: 1 }], 160);
  }, [value]);

  // the list grows from its chip and takes focus on the chosen option
  useEffect(() => {
    if (!open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fade(list.current, reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], 180);
    const items = list.current?.querySelectorAll<HTMLButtonElement>("button[role=option]");
    const sel = [...(items ?? [])].find((b) => b.getAttribute("aria-selected") === "true") ?? items?.[0];
    sel?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  const onListKey = (e: KeyboardEvent) => {
    const items = [...(list.current?.querySelectorAll<HTMLButtonElement>("button[role=option]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(at + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(at - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const ink = current.accent === "cobalt" ? "text-paper" : "text-charcoal";

  return (
    <span ref={wrap} className="relative inline-block align-baseline">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`bg-tile-${current.accent} ${ink} inline-flex items-center gap-[0.28em] py-[0.08em] pl-[0.12em] pr-[0.2em] leading-[1.15] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] [-webkit-tap-highlight-color:transparent]`}
      >
        <span
          className="inline-flex size-[0.86em] shrink-0 items-center justify-center bg-charcoal [&_svg]:size-[1.6em]"
          style={{ color: `var(--${current.accent})` }}
          aria-hidden="true"
        >
          <span className="font-mono text-[0.3em] font-normal leading-none tracking-normal">{current.tile}</span>
        </span>
        <span ref={word} className="whitespace-nowrap">
          {current.label}
        </span>
        <ChevronDown {...iconProps} aria-hidden="true" className={`size-[0.5em] shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          aria-label={label}
          onKeyDown={onListKey}
          className="absolute left-0 top-[calc(100%+8px)] z-40 w-max min-w-[15rem] max-w-[calc(100vw-3rem)] origin-top-left border border-line bg-card py-1 font-sans text-base font-medium leading-normal tracking-normal text-foreground shadow-lg"
        >
          {options.map((o) => {
            const sel = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={sel}
                  onClick={() => {
                    onChange(o.value);
                    close();
                  }}
                  className="flex min-h-11 w-full items-center gap-3 px-3 text-left transition-colors duration-150 hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                >
                  <span
                    className={`bg-tile-${o.accent} inline-flex size-6 shrink-0 items-center justify-center font-mono text-[10px] ${o.accent === "cobalt" ? "text-paper" : "text-charcoal"} [&_svg]:size-3.5`}
                    aria-hidden="true"
                  >
                    {o.tile}
                  </span>
                  <span className={`flex-1 ${o.count === 0 ? "text-muted-foreground" : ""}`}>{o.listLabel ?? o.label}</span>
                  {o.count !== undefined && <span className="label tabular">{o.count}</span>}
                  <Check {...iconProps} size={16} aria-hidden="true" className={sel ? "opacity-100" : "opacity-0"} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </span>
  );
}
