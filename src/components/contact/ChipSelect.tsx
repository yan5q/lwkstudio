/**
 * Sentence chip (brand manual 04.3): a square accent block that IS the field. Clicking it opens
 * the block downwards: the list keeps the block's colour and typeface, so it reads as one shape.
 * A listbox by hand: arrows, Home/End, typing a letter, Enter, Esc and Tab all work.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { iconProps } from "@/components/brand";
import { scrollToY } from "@/lib/smoothScroll";
import type { Accent } from "@/data/site";

export interface ChipOption {
  id: string;
  label: string;
  /** Overrides the chip's accent while this option is picked (service chips follow the service). */
  accent?: Accent;
  icon?: IconSvgElement;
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
  icon: IconSvgElement;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = options.find((o) => o.id === value) ?? options[0];
  const a = current.accent ?? accent;
  const items = () => [...(list.current?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];

  // head and list open as one rectangle: measure the list, widen the head to match, and slide both
  // left together if they would pass the form's right edge; scroll if the list runs below the fold
  useLayoutEffect(() => {
    const el = list.current;
    if (!open || !el) return;
    const chip = wrap.current!;
    const box = el.getBoundingClientRect();
    const own = chip.getBoundingClientRect();
    const right = chip.closest("form")?.getBoundingClientRect().right ?? document.documentElement.clientWidth - 16;
    chip.style.setProperty("--shift", `${Math.min(0, right - own.left - box.width)}px`);
    chip.style.setProperty("--open-w", `${box.width}px`);
    chip.style.setProperty("--grow", `${box.width - own.width}px`);
    const dock = window.innerWidth < 1024 ? 96 : 24;
    const below = box.bottom + dock - window.innerHeight;
    if (below > 0) scrollToY(window.scrollY + below);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    (items().find((el) => el.getAttribute("aria-selected") === "true") ?? items()[0])?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  const onListKey = (e: KeyboardEvent) => {
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      all[(i + all.length) % all.length]?.focus({ preventScroll: true });
    };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[at]) choose(options[at].id);
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const key = e.key.toLocaleLowerCase();
      const hit = all.findIndex((_, i) => options[(at + 1 + i) % all.length].label.toLocaleLowerCase().startsWith(key));
      if (hit >= 0) go((at + 1 + hit) % all.length);
    }
  };

  return (
    <span ref={wrap} className={`brief-chip bg-tile-${a}`} data-open={open || undefined} style={{ "--chip": `var(--${a})`, "--chip-ink": a === "cobalt" ? "var(--paper)" : "var(--charcoal)", "--chip-lift": a === "cobalt" ? "var(--charcoal)" : "var(--paper)" } as CSSProperties}>
      <button
        ref={trigger}
        id={id}
        type="button"
        className="brief-chip-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="brief-chip-tile" aria-hidden="true">
          <HugeiconsIcon icon={current.icon ?? icon} strokeWidth={2} />
        </span>
        <span key={current.id} className="brief-chip-word">{current.label}</span>
        <ChevronDown {...iconProps} className="brief-chip-chev" aria-hidden="true" />
      </button>
      {open && (
        <ul ref={list} id={listId} role="listbox" aria-label={label} className="brief-chip-list" onKeyDown={onListKey}>
          {options.map((o) => (
            <li key={o.id} role="option" tabIndex={-1} aria-selected={o.id === current.id} className="brief-chip-option" onClick={() => choose(o.id)}>
              <Check size={20} {...iconProps} strokeWidth={2.5} aria-hidden="true" className="brief-chip-check" />
              <span>{o.label}</span>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}

export function ChipStyles() {
  return (
    <style>{`
      .brief-sentence { font-family: var(--font-display); font-weight: 600; letter-spacing: -0.025em;
        font-size: clamp(1.625rem, 4.2vw, 3.75rem); line-height: 1.42; color: var(--fg); }
      .brief-chip { position: relative; display: inline-block; max-width: 100%; line-height: 1.15; vertical-align: baseline; color: var(--chip-ink);
        transition: background-color 160ms var(--ease-out); }
      .brief-chip[data-open] { z-index: 40; }
      .brief-chip[data-open]::before { content: ""; position: absolute; top: 0; bottom: 0; left: var(--shift, 0px); width: var(--open-w, 100%); background: var(--chip); }
      .brief-chip[data-open] .brief-chip-btn { transform: translateX(var(--shift, 0px)); }
      .brief-chip-btn { position: relative; display: inline-flex; align-items: baseline; gap: .28em; max-width: 100%; padding: .06em .22em .06em .18em; text-align: left; cursor: pointer;
        font: inherit; letter-spacing: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
      .brief-chip-btn:focus-visible { outline: 2px solid var(--fg); outline-offset: 3px; }
      .brief-chip-tile { display: inline-flex; align-items: center; justify-content: center;
        align-self: center; width: .9em; height: .9em; background: var(--charcoal); color: var(--paper); flex-shrink: 0; }
      .brief-chip-tile svg { width: .58em; height: .58em; }
      .brief-chip-chev { align-self: center; width: .5em; height: .5em; flex-shrink: 0; transition: transform 220ms var(--ease-out); }
      .brief-chip[data-open] .brief-chip-chev { transform: translateX(var(--grow, 0px)) rotate(180deg); }
      .brief-chip-word { min-width: 0; animation: brief-word 160ms var(--ease-out); }
      @keyframes brief-word { from { opacity: 0; } }
      /* the list keeps the sentence's em, so its columns are the head's columns: tile .18 + .9, gap .28 */
      .brief-chip-list { position: absolute; top: calc(100% - 1px); left: var(--shift, 0px); min-width: 100%; width: max-content; max-width: calc(100vw - 2 * var(--gutter));
        background: var(--chip); animation: brief-open 260ms var(--ease-out); }
      @keyframes brief-open { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
      .brief-chip-option { display: grid; grid-template-columns: .9em auto; column-gap: .28em; justify-content: start; align-items: center; padding: 0 .3em 0 .18em; cursor: pointer; }
      .brief-chip-option > span { display: flex; align-items: center; min-height: 2.75rem; padding: .25rem 0; font-size: clamp(1.125rem, 1.6vw, 1.375rem); line-height: 1.2; letter-spacing: -0.015em; }
      .brief-chip-option:focus { outline: none; background: color-mix(in srgb, var(--chip), var(--chip-lift) 28%); }
      .brief-chip-option:focus-visible { outline: 2px solid var(--chip-ink); outline-offset: -2px; }
      .brief-chip-check { justify-self: center; visibility: hidden; }
      .brief-chip-option[aria-selected="true"] .brief-chip-check { visibility: visible; }
      @media (hover: hover) and (pointer: fine) {
        .brief-chip-option:hover { background: color-mix(in srgb, var(--chip), var(--chip-lift) 28%); }
        .brief-chip-list:hover .brief-chip-option:focus:not(:hover) { background: transparent; }
      }
      @media (prefers-reduced-motion: reduce) { .brief-chip-list { animation: brief-word 120ms linear; } }
    `}</style>
  );
}
