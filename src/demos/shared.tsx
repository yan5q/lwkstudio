/**
 * Frame shared by all demo sites: a thin bar that says it is a demo of a made-up business,
 * and a notice that replaces real form submits (nothing leaves the browser).
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import type { LucideIcon } from "lucide-react";

import { NoticeCtx, type Notify } from "./hooks";

export function DemoShell({
  children,
  industry,
  business,
  backTo,
  inquiry,
}: {
  children: ReactNode;
  industry: string;
  business: string;
  backTo: string;
  inquiry: string;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const notify = useCallback<Notify>((what) => setNotice(what), []);

  useEffect(() => {
    if (!notice) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNotice(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notice]);

  return (
    <NoticeCtx.Provider value={notify}>
      <div className="font-sans">
        {/* Studio chrome (Lowkey brand): the demo below keeps its own fonts and colours. */}
        <div
          role="region"
          aria-label="Informace o ukázce"
          className="sticky top-0 z-[60] flex min-h-12 items-center gap-3 bg-charcoal px-3 text-[14px] text-paper sm:px-5"
        >
          <Link to={backTo} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-paper/70 transition-colors duration-150 hover:text-paper">
            <ArrowLeft size={16} strokeWidth={2} strokeLinecap="square" aria-hidden="true" />
            <Logo variant="wordmark" height={15} title="Lowkey Studio, zpět na obor" className="hidden sm:inline-block" />
            <span className="sr-only sm:hidden">Zpět</span>
          </Link>
          <span className="h-4 w-px bg-paper/20" aria-hidden="true" />
          <p className="min-w-0 flex-1 truncate whitespace-nowrap">
            <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.02em] text-tomato">Ukázka</span>
            <span className="md:hidden text-paper/80">smyšlená firma</span>
            <span className="hidden md:inline">
              Web pro obor {industry}. <span className="text-paper/60">{business} je smyšlená firma, formuláře nic neodesílají.</span>
            </span>
          </p>
          <Link
            to={inquiry}
            className="group inline-flex h-9 shrink-0 items-stretch gap-[3px] font-medium transition-transform duration-150 active:scale-[0.97]"
          >
            <span className="inline-flex items-center bg-paper px-3 text-charcoal">
              <span className="sm:hidden">Chci web</span>
              <span className="hidden sm:inline">Chci podobný web</span>
            </span>
            <span className="inline-flex w-9 items-center justify-center bg-tomato text-charcoal">
              <ArrowUpRight size={15} strokeWidth={2} strokeLinecap="square" aria-hidden="true" />
            </span>
          </Link>
        </div>
        {children}
        {notice && (
          <div className="fixed inset-0 z-[70] flex items-end justify-center bg-charcoal/50 p-4 sm:items-center" onClick={() => setNotice(null)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-notice-title"
              className="relative w-full max-w-md border border-charcoal/15 bg-paper p-6 text-charcoal shadow-xl motion-safe:animate-[sheet-in_200ms_var(--ease-out)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center text-stone hover:bg-charcoal/5"
                aria-label="Zavřít"
              >
                <X size={18} strokeWidth={2} strokeLinecap="square" />
              </button>
              <p className="font-mono text-[11px] uppercase tracking-[0.02em] text-tomato-deep">Ukázka</p>
              <p id="demo-notice-title" className="mt-2 pr-8 text-xl font-semibold">{notice}: hotovo, jen naoko</p>
              <p className="mt-2 leading-[1.6] text-stone">
                Na skutečném webu by teď přišel e-mail vám i zákazníkovi. Tady je to jen ukázka, nic se neodeslalo.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={inquiry} className="inline-flex h-11 items-stretch gap-[3px] text-sm font-medium transition-transform duration-150 active:scale-[0.97]">
                  <span className="inline-flex items-center bg-charcoal px-4 text-paper">Chci takový web</span>
                  <span className="inline-flex w-11 items-center justify-center bg-tomato text-charcoal">
                    <ArrowUpRight size={16} strokeWidth={2} strokeLinecap="square" aria-hidden="true" />
                  </span>
                </Link>
                <button type="button" onClick={() => setNotice(null)} className="inline-flex h-11 items-center border border-charcoal/20 px-4 text-sm font-medium transition-colors duration-150 hover:border-charcoal">
                  Pokračovat v ukázce
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NoticeCtx.Provider>
  );
}

/**
 * Stand-in for a photo the client supplies. A toned block with an icon and a caption,
 * so the layout reads as finished without pretending to be a real photo.
 */
export function PhotoSlot({
  icon: Icon,
  label,
  className = "",
  tone = "#d9d4ca",
  ink = "#00000033",
  quiet = false,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  tone?: string;
  ink?: string;
  /** No icon and the caption in the top corner, for slots that carry text on top */
  quiet?: boolean;
}) {
  const solid = ink.slice(0, 7);
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        backgroundColor: tone,
        backgroundImage: `radial-gradient(circle at 30% 20%, #ffffff40, transparent 60%), repeating-linear-gradient(135deg, ${solid}12 0 1px, transparent 1px 22px)`,
      }}
      role="img"
      aria-label={`Místo pro fotku: ${label}`}
    >
      {!quiet && <Icon size={36} strokeWidth={1} style={{ color: ink }} aria-hidden="true" />}
      <span className={`absolute text-[11px] font-medium tracking-wide ${quiet ? "right-3 top-2" : "bottom-2 left-3"}`} style={{ color: ink }}>
        {label}
      </span>
    </div>
  );
}
