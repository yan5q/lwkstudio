/**
 * Building blocks shared by the service, industry, demo and tool pages, drawn to the
 * Lowkey brand manual: Unbounded headlines, Funnel Sans body, Martian Mono labels and
 * prices, square cards on 1px lines, one Split button per view, Blinds as light.
 *
 * Each page sets its lead accent on its root (`leadStyle("cobalt")` from services/accents); the Split button's
 * tile, list bullets and the hero light follow it.
 */
import { type CSSProperties, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { fetchWithCache } from "@/lib/api";
import { usePageReveal } from "@/hooks/usePageReveal";
import type { Faq, Step } from "@/data/pages";
import type { Accent } from "@/data/site";
import { Blinds, SplitButton, TicksButton, container, iconProps } from "./brand";

export const sectionY = "border-t border-line py-16 sm:py-[104px]";
/** Hero top padding clears the floating nav (≈110px on desktop). */
export const heroTop = "pt-36 pb-16 lg:pt-44 lg:pb-[104px]";


/** Square inputs on 1px lines, shared by the forms on these pages. */
export const inputClass =
  "w-full h-12 border border-input-border bg-input px-4 text-base text-foreground placeholder:text-muted-foreground/80 transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
export const fieldLabel = "mb-2 block text-[15px] font-medium text-foreground";

/* ------------------------------------------------------------------ hero */

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label="Drobečková navigace" className="mb-8">
      <ol className="label flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.to ? (
              <Link to={it.to} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline md:min-h-0">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Page hero: breadcrumbs or eyebrow, the h1 (rises line by line), intro, actions and an aside
 * (usually a 3D scene). Without an aside the Blinds fall in from the right as the hero's light.
 */
export function PageHero({
  crumbs,
  title,
  intro,
  actions,
  aside,
  light = true,
  children,
}: {
  crumbs?: { name: string; to?: string }[];
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  /** The Blinds on the right; off where the page below brings its own colour. */
  light?: boolean;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  usePageReveal(root);
  return (
    <section ref={root} className={`relative isolate overflow-hidden ${heroTop}`} aria-labelledby="page-title">
      {!aside && light && (
        <Blinds
          animate
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[52%] opacity-90 md:block"
        />
      )}
      <div className={`${container} grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6`}>
        <div className={aside ? "lg:col-span-6" : "lg:col-span-8"}>
          {crumbs && <Breadcrumbs items={crumbs} />}
          <h1 id="page-title" data-reveal-title className="t-h1 max-w-[18ch] text-foreground">
            {title}
          </h1>
          {intro && <p data-reveal className="t-body t-body-lg mt-6 max-w-xl">{intro}</p>}
          {actions && <div data-reveal className="mt-10 flex flex-wrap items-center gap-4">{actions}</div>}
          {children}
        </div>
        {aside && <div data-reveal className="lg:col-span-6">{aside}</div>}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- sections */

/** Section heading: mono eyebrow over an Unbounded h2. */
export function SectionHead({ id, title, text, className = "" }: { id: string; n?: string; label?: string; title: ReactNode; text?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <H2 id={id}>{title}</H2>
      {text && <p className="mt-5 max-w-xl text-lg leading-[1.55]">{text}</p>}
    </div>
  );
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="t-h2 max-w-3xl text-foreground">
      {children}
    </h2>
  );
}

/** A small square in the page's lead accent, as a list bullet. */
export const LeadSquare = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`inline-block h-2 w-2 shrink-0 bg-lead ${className}`} />
);

export function CheckList({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 border-b border-line sm:grid-cols-2" aria-label={label}>
      {items.map((it) => (
        <li key={it} className="flex items-baseline gap-4 border-t border-line py-4 text-foreground">
          <LeadSquare className="translate-y-[-2px]" />
          {it}
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps, numbered = true }: { steps: Step[]; numbered?: boolean }) {
  return (
    <ol className={`grid grid-cols-1 gap-x-6 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {steps.map((s, i) => (
        <li key={s.title} className="border-t border-foreground pt-5 pb-10">
          {numbered ? (
            <span className="font-mono text-[13px] tabular-nums text-accent-text">[{String(i + 1).padStart(2, "0")}]</span>
          ) : (
            <LeadSquare />
          )}
          <h3 className="mt-4 font-sans text-xl font-semibold text-foreground">{s.title}</h3>
          <p className="mt-2 leading-[1.55]">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ faq }: { faq: Faq[] }) {
  return (
    <div className="border-b border-line">
      {faq.map((f) => (
        <details key={f.q} className="group border-t border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-foreground [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-line" aria-hidden="true">
              <Plus size={16} {...iconProps} className="transition-transform duration-200 ease-[var(--ease-out)] group-open:rotate-45 motion-reduce:transition-none" />
            </span>
          </summary>
          <p className="max-w-3xl pb-6 leading-[1.6]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

const rowAccents = ["tomato", "apricot", "bubblegum", "butter", "pool", "cobalt"] as const;

/**
 * The arrow of a link row or card. When its `.arrow-host` is hovered or focused, a colour tile grows
 * from the corner the arrow comes from, the arrow leaves up right and a fresh one follows it in.
 */
export function ArrowTile({ i = 0, accent = rowAccents[i % rowAccents.length], className = "" }: { i?: number; accent?: Accent; className?: string }) {
  return (
    <span
      className={`arrow-tile ${className}`}
      style={{ "--tile": `var(--${accent})`, "--tile-ink": accent === "cobalt" ? "var(--paper)" : "var(--charcoal)" } as CSSProperties}
      aria-hidden="true"
    >
      <ArrowUpRight size={20} {...iconProps} />
      <ArrowUpRight size={20} {...iconProps} />
    </span>
  );
}

/** Name ... meta and an arrow: rows for lists of services, industries and other pages. */
export function IndexRows({
  items,
  label,
  columns = 1,
}: {
  items: { to: string; title: string; text?: string; meta?: ReactNode; lead?: ReactNode }[];
  label?: string;
  columns?: 1 | 2;
}) {
  return (
    <ul aria-label={label} className={`grid grid-cols-1 gap-x-10 pt-px ${columns === 2 ? "md:grid-cols-2" : ""}`}>
      {items.map((it, i) => (
        <li key={it.to} className="-mt-px border-y border-line">
          <Link to={it.to} className="arrow-host index-row flex h-full min-h-16 items-center justify-between gap-6 py-4">
            <span className="min-w-0">
              <span className="flex items-center gap-3 text-lg font-medium text-foreground">
                {it.lead}
                {it.title}
              </span>
              {it.text && <span className="mt-1 block leading-[1.5]">{it.text}</span>}
              {it.meta && <span className="mt-1 block tabular-nums text-foreground sm:hidden">{it.meta}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-4">
              {it.meta && <span className="hidden tabular-nums text-foreground sm:inline">{it.meta}</span>}
              <ArrowTile i={i} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Mono price block: small label, the price, a note. */
export function PriceBlock({ label = "Cena", price, note, className = "" }: { label?: string; price: ReactNode; note?: ReactNode; className?: string }) {
  return (
    <div className={`border-t border-line pt-5 ${className}`}>
      <p className="label">{label}</p>
      <p className="mt-2 font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-foreground sm:text-4xl">{price}</p>
      {note && <p className="mt-3 max-w-md leading-[1.55]">{note}</p>}
    </div>
  );
}

/* --------------------------------------------------------------- projects */

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
}

/** Real portfolio projects, picked by the start of their title. Nothing shows until they load. */
export function ExampleProjects({ titles, note }: { titles: string[]; note?: string }) {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    if (!titles.length) return;
    let alive = true;
    fetchWithCache<{ success: boolean; data: Project[] }>("/api/projects")
      .then((res) => {
        if (!alive) return;
        const all = res.data ?? [];
        setProjects(titles.map((t) => all.find((p) => p.title.startsWith(t))).filter((p): p is Project => !!p));
      })
      .catch(() => alive && setProjects([]));
    return () => {
      alive = false;
    };
  }, [titles]);

  return (
    <div>
      {note && <p className="mb-10 max-w-2xl text-lg leading-[1.55]">{note}</p>}
      {titles.length > 0 && (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy={projects === null}>
          {(projects ?? titles.map(() => null)).map((p, i) =>
            p ? (
              <li key={p.id}>
                <Link to={`/project/${p.id}`} className="group flex h-full flex-col border border-line bg-card p-6 transition-colors duration-150 hover:border-foreground">
                  <p className="label">{p.category}</p>
                  <h3 className="mt-4 font-sans text-xl font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 leading-[1.55]">{p.description}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-foreground">
                    Detail projektu
                    <ArrowUpRight size={16} {...iconProps} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ) : (
              <li key={`s${i}`} className="h-56 border border-line bg-card" aria-hidden="true" />
            ),
          )}
        </ul>
      )}
      <Link to="/projects" className="idx-link mt-8">
        <span>Všechny projekty</span>
        <ArrowUpRight size={14} {...iconProps} className="idx-arrow" aria-hidden="true" />
      </Link>
    </div>
  );
}

/* -------------------------------------------------------------- closing */

/** Czech typography: a one-letter preposition never hangs at the end of a line. */
const tie = (s: string) => s.replace(/(^|\s)([ksvzouai])\s/gi, "$1$2\u00a0");

/**
 * The page's last word: a big question on the open page, what happens next beside it,
 * one Split button and a Ticks button. No panel, the size of the type does the work.
 */
export function ClosingCta({
  title,
  text,
  to,
  label,
  secondary = { to: "/contact", label: "Napsat nebo zavolat" },
}: {
  title: ReactNode;
  text: ReactNode;
  to: string;
  label: string;
  secondary?: { to: string; label: string } | null;
}) {
  return (
    <section className="pt-20 pb-24 lg:pt-28 lg:pb-36" aria-labelledby="cta-title">
      <div className={`${container} grid gap-x-6 gap-y-8 lg:grid-cols-12 lg:items-end`}>
        <h2 id="cta-title" className="cta-title t-h1 lg:col-span-7">{title}</h2>
        <div className="lg:col-span-5">
          <p className="max-w-[34rem] text-lg leading-[1.5] lg:text-xl">{typeof text === "string" ? tie(text) : text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-5">
            <SplitButton to={to}>{label}</SplitButton>
            {secondary && <TicksButton to={secondary.to}>{secondary.label}</TicksButton>}
          </div>
        </div>
      </div>
    </section>
  );
}
