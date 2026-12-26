import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowUpRight01Icon, Calendar03Icon, ClipboardIcon, Coins01Icon, Cursor02Icon, Folder01Icon, Search01Icon, Shield01Icon,
} from "@hugeicons/core-free-icons";
import { tools, type Tool, type ToolId } from "@/data/tools";
import type { ShelfHandle } from "./three/toolShelf";
import type { Accent } from "@/data/site";
import { prefersReducedMotion } from "@/lib/firstPage";
import { whenQuiet } from "@/lib/whenQuiet";

/** Colour tile per tool, the same pairing of colour and icon as in the navbar. */
const tiles: Record<ToolId, { accent: Accent; icon: IconSvgElement }> = {
  poptavka: { accent: "tomato", icon: ClipboardIcon },
  rezervace: { accent: "tomato", icon: Calendar03Icon },
  audit: { accent: "pool", icon: Search01Icon },
  kalkulacka: { accent: "apricot", icon: Coins01Icon },
  ukazky: { accent: "cobalt", icon: Cursor02Icon },
  klient: { accent: "bubblegum", icon: Folder01Icon },
  pece: { accent: "butter", icon: Shield01Icon },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** A tool by id, or with some of its link and copy replaced (another target, English). */
type Item = ToolId | ({ id: ToolId } & Partial<Tool>);

interface Props {
  items: Item[];
  label: string;
  className?: string;
}

/**
 * Tools and side pages as one strip in the navbar's language: cells split by hairlines, a
 * colour tile next to each name, an arrow on hover. Each cell has a small 3D object that
 * reacts on hover or focus. The cells are plain links; one canvas over the row draws all objects
 * (three.js loads only when the row comes near the viewport). Without WebGL, or before
 * it loads, each slot shows a line icon instead.
 */
export function ToolShelf({ items, label, className = "" }: Props) {
  const list = items.map((it) => (typeof it === "string" ? tools[it] : { ...tools[it.id], ...it }));
  const ids = list.map((t) => t.id).join(",");
  const wrap = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const handle = useRef<ShelfHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(prefersReducedMotion);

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
        whenQuiet()
          .then(() => import("./three/toolShelf"))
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

  return (
    <div ref={wrap} className={`relative -mx-(--gutter) sm:mx-0 ${className}`}>
      {/* phones: a sideways row that bleeds to the screen edge; from sm up: a grid */}
      <ul ref={row} className="shelf" aria-label={label}>
        {list.map((t, i) => {
          const { accent, icon } = tiles[t.id];
          return (
            <li key={t.id} className="shelf-item">
              <Link to={t.to} onPointerEnter={hover(i)} onPointerLeave={leave} onFocus={hover(i)} onBlur={leave} className="shelf-cell">
                <div ref={(el) => { slots.current[i] = el; }} aria-hidden="true" className="shelf-slot">
                  <HugeiconsIcon
                    icon={icon}
                    size={32}
                    strokeWidth={1.5}
                    className={`text-muted-foreground transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
                  />
                </div>
                <span className="shelf-name">
                  <span className={`tile nav-tile bg-tile-${accent}`} aria-hidden="true">
                    <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} />
                  </span>
                  {t.title}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={1.75} className="shelf-arrow" aria-hidden="true" />
                </span>
                <span className="mt-3 block leading-[1.5]">{t.text}</span>
                <span className="mt-auto block pt-5 font-medium tabular-nums">{t.tag}</span>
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
