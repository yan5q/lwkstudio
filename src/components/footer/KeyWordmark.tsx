/**
 * The wordmark as a keyboard: "low key" is a key pressed down. The letter under the pointer sinks
 * and takes its brand colour, its neighbours give a little, everything returns when you leave.
 * When the footer first scrolls into view the letters come up in colour and settle to paper.
 */
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { scrollToY } from "@/lib/smoothScroll";
import { WORDMARK_TRANSFORM, WORDMARK_VIEWBOX, wordmarkLetters } from "./wordmark";

/** Depths in viewBox units (the letters are 554 tall). */
const HOVER = 58;
const PRESS = 84;
/** How far the give spreads to the sides, in viewBox units. */
const SPREAD = 210;

export function KeyWordmark({ to, label }: { to: string; label: string }) {
  const root = useRef<HTMLAnchorElement>(null);
  const keys = useRef<{ el: SVGGElement; left: number; right: number; move: (y: number) => void }[]>([]);
  const ready = useRef(false);
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const letters = gsap.utils.toArray<SVGGElement>(".key-letter", root.current);
      const measure = letters.map((el) => {
        const box = el.getBBox();
        return { el, left: box.x, right: box.x + box.width };
      });
      const arm = () => {
        keys.current = measure.map((k) => ({ ...k, move: gsap.quickTo(k.el, "y", { duration: 0.4, ease: "power3" }) }));
        ready.current = true;
      };
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        keys.current = measure.map((k) => ({ ...k, move: () => {} }));
        ready.current = true;
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(letters, { y: 720 });
        const io = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            io.disconnect();
            letters.forEach((el) => el.classList.add("is-lit"));
            letters.forEach((el, i) => gsap.delayedCall(0.7 + i * 0.06, () => el.classList.remove("is-lit")));
            gsap.to(letters, {
              y: 0,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.06,
              onComplete: arm,
            });
          },
          { threshold: 0.35 },
        );
        io.observe(root.current!);
        return () => io.disconnect();
      });
    },
    { scope: root },
  );

  const play = (e: PointerEvent, depth: number) => {
    if (!ready.current) return;
    const svg = root.current!.querySelector("svg")!.getBoundingClientRect();
    const x = ((e.clientX - svg.left) / svg.width) * 2358.79;
    let nearest = 0;
    let best = Infinity;
    keys.current.forEach((k, i) => {
      const gap = Math.max(k.left - x, x - k.right, 0);
      if (gap < best) {
        best = gap;
        nearest = i;
      }
      k.move(depth * Math.exp(-((gap / SPREAD) ** 2)) * (gap ? 0.55 : 1));
    });
    keys.current.forEach((k, i) => k.el.classList.toggle("is-lit", i === nearest));
  };
  const release = () => {
    if (!ready.current) return;
    keys.current.forEach((k) => {
      k.move(0);
      k.el.classList.remove("is-lit");
    });
  };

  return (
    <Link
      ref={root}
      to={to}
      aria-label={label}
      className="key-wordmark"
      onPointerMove={(e) => play(e, e.buttons ? PRESS : HOVER)}
      onPointerDown={(e) => play(e, PRESS)}
      onPointerUp={(e) => (e.pointerType === "mouse" ? play(e, HOVER) : release())}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={() => {
        if (pathname === to) scrollToY(0);
      }}
    >
      <svg viewBox={WORDMARK_VIEWBOX} aria-hidden="true">
        {wordmarkLetters.map((l) => (
          <g key={l.id} className="key-letter" style={{ "--key": `var(--${l.accent})` } as CSSProperties}>
            <path d={l.d} transform={WORDMARK_TRANSFORM} />
          </g>
        ))}
      </svg>
    </Link>
  );
}
