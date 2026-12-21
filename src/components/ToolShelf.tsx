import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, CalendarClock, ClipboardList, FolderLock, LayoutTemplate, Search, ShieldCheck, TrendingDown,
  type LucideIcon,
} from "lucide-react";
import { tools, type ToolId } from "@/data/tools";
import type { ShelfHandle } from "./three/toolShelf";
import { iconProps } from "./brand";

const icons: Record<ToolId, LucideIcon> = {
  poptavka: ClipboardList,
  rezervace: CalendarClock,
  audit: Search,
  kalkulacka: TrendingDown,
  ukazky: LayoutTemplate,
  klient: FolderLock,
  pece: ShieldCheck,
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Item = ToolId | { id: ToolId; to: string };

interface Props {
  items: Item[];
  /** grid: cards with the object on top (a sideways row on phones); list: compact rows */
  layout?: "grid" | "list";
  label: string;
  className?: string;
}

/**
 * Tools and side pages as clickable cards, each with a small 3D object that reacts on
 * hover or focus. The cards are plain links; one canvas over the row draws all objects
 * (three.js loads only when the row comes near the viewport). Without WebGL, or before
 * it loads, each slot shows a line icon instead.
 */
export function ToolShelf({ items, layout = "grid", label, className = "" }: Props) {
  const list = items.map((it) => (typeof it === "string" ? tools[it] : { ...tools[it.id], to: it.to }));
  const ids = list.map((t) => t.id).join(",");
  const wrap = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const handle = useRef<ShelfHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !hasWebGL()) return;
    let cancelled = false;

    const load = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        load.disconnect();
        import("./three/toolShelf")
          .then(({ mountToolShelf }) => {
            if (cancelled || !canvas.current) return;
            handle.current = mountToolShelf(canvas.current, {
              tools: ids.split(",") as ToolId[],
              slots: () => slots.current,
              still,
            });
            setReady(true);
            show.observe(el);
          })
          .catch(() => {});
      },
      { rootMargin: "400px 0px" },
    );
    load.observe(el);

    // the entrance plays once the row is actually on screen
    const show = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        show.disconnect();
        handle.current?.reveal();
      },
      { threshold: 0.35 },
    );

    const ro = new ResizeObserver(() => handle.current?.resize());
    ro.observe(el);
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const r = row.current;
    const onScroll = () => handle.current?.invalidate();
    r?.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelled = true;
      load.disconnect();
      show.disconnect();
      ro.disconnect();
      mo.disconnect();
      r?.removeEventListener("scroll", onScroll);
      handle.current?.dispose();
      handle.current = null;
      setReady(false);
    };
  }, [ids, still]);

  const hover = (i: number) => () => handle.current?.setHover(i);
  const leave = () => handle.current?.setHover(-1);
  const grid = layout === "grid";

  // phones: a sideways row that bleeds to the screen edge; from sm up: a grid
  const cols = list.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  const rowClass = grid
    ? `flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-1 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 ${cols}`
    : "border-t border-line";

  return (
    <div ref={wrap} className={`relative ${grid ? "-mx-(--gutter) sm:mx-0" : ""} ${className}`}>
      <ul ref={row} className={rowClass} aria-label={label}>
        {list.map((t, i) => {
          const Icon = icons[t.id];
          const slot = (cls: string) => (
            <div ref={(el) => { slots.current[i] = el; }} aria-hidden="true" className={`relative flex items-center justify-center ${cls}`}>
              <Icon
                size={grid ? 28 : 22}
                {...iconProps}
                className={`text-muted-foreground transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
              />
            </div>
          );
          return (
            <li key={t.id} className={grid ? "w-[78%] max-w-80 shrink-0 snap-start sm:w-auto sm:max-w-none" : "border-b border-line"}>
              <Link
                to={t.to}
                onPointerEnter={hover(i)}
                onPointerLeave={leave}
                onFocus={hover(i)}
                onBlur={leave}
                className={
                  grid
                    ? "group flex h-full flex-col border border-line bg-card p-5 transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-foreground active:scale-[0.985]"
                    : "group flex min-h-16 items-center gap-4 py-2"
                }
              >
                {slot(grid ? "-mx-3 -mt-3 h-36 sm:h-40" : "h-24 w-28 shrink-0")}
                <span className={grid ? "mt-3 flex flex-1 flex-col" : "min-w-0 flex-1"}>
                  {grid && <span className="label tabular">{t.tag}</span>}
                  <span className={`${grid ? "mt-2 text-xl" : "text-lg"} block font-semibold text-foreground`}>
                    {t.title}
                  </span>
                  <span className={`mt-1 block text-muted-foreground ${grid ? "leading-[1.5]" : "text-[15px]"}`}>{t.text}</span>
                </span>
                <ArrowUpRight
                  size={18}
                  {...iconProps}
                  aria-hidden="true"
                  className={`shrink-0 text-muted-foreground transition-transform duration-150 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground ${grid ? "mt-5" : ""}`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
