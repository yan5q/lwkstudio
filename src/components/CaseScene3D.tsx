import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Accent } from "@/data/site";
import type { CaseExtra, CaseSceneHandle } from "./three/caseScene";
import { prefersReducedMotion } from "@/lib/firstPage";
import { whenQuiet } from "@/lib/whenQuiet";

gsap.registerPlugin(ScrollTrigger);

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

interface Props {
  image: string | null;
  extra?: CaseExtra;
  /** The project's accent: the slab edges warm up to it as the stack opens. */
  accent?: Accent;
  className?: string;
}

/**
 * The case-study header scene. On load the stack opens halfway; scrolling the header out
 * of view opens it the rest of the way. three.js loads in its own chunk, the space is
 * reserved up front, and reduced motion gets one still frame, fully open.
 */
export function CaseScene3D({ image, extra, accent, className = "h-72 sm:h-96 lg:h-[30rem]" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<CaseSceneHandle | null>(null);
  const latest = useRef(0.5);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [still, setStill] = useState(prefersReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!wrap.current || !hasWebGL()) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    whenQuiet()
      .then(() => import("./three/caseScene"))
      .then(({ mountCaseScene }) => {
        if (cancelled || !canvas.current) return;
        handle.current = mountCaseScene(canvas.current, { image, extra, still, accent });
        handle.current.setProgress(latest.current);
        setReady(true);
      })
      .catch(() => setFailed(true));

    const ro = new ResizeObserver(() => handle.current?.resize());
    ro.observe(wrap.current);
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      ro.disconnect();
      mo.disconnect();
      handle.current?.dispose();
      handle.current = null;
      setReady(false);
    };
  }, [image, extra, still, accent]);

  // Scrolling past the scene opens the stack from halfway to fully
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 70%",
      end: "bottom 20%",
      onUpdate: (self) => {
        latest.current = 0.5 + 0.5 * self.progress;
        handle.current?.setProgress(latest.current);
      },
    });
    return () => st.kill();
  }, []);

  // A gentle tilt toward the mouse, only with a real pointer
  useEffect(() => {
    const el = wrap.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = ((e.clientY - r.top) / r.height) * 2 - 1;
      handle.current?.setPointer(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    };
    const leave = () => handle.current?.setPointer(0, 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className={`relative w-full ${className}`}>
      {!failed && (
        <canvas
          ref={canvas}
          style={{ maskImage: "linear-gradient(to bottom, #000 90%, transparent)" }}
          className={`h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
