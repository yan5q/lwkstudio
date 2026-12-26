import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneHandle, SceneVariant } from "./three/scenes";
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
  variant: SceneVariant;
  /** Element whose passage through the viewport drives the scene (defaults to the scene itself). */
  progressTarget?: RefObject<HTMLElement | null>;
  start?: string;
  end?: string;
  className?: string;
  /** Drive the scene from React instead of scroll (0..1). */
  progress?: number;
  /** Scene-specific state, passed to the scene whenever it changes. */
  data?: unknown;
}

/**
 * One of the small 3D scenes. three.js is only downloaded when a scene comes near the
 * viewport (all scenes share one chunk), the space is reserved up front so nothing jumps,
 * and with reduced motion it renders a single still frame.
 */
export function Scene3D({ variant, progressTarget, start = "top 85%", end = "bottom 55%", className = "h-72 sm:h-80 lg:h-[24rem]", progress, data }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<SceneHandle | null>(null);
  const latest = useRef(progress ?? 0);
  const latestData = useRef(data);
  const controlled = progress !== undefined;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [still, setStill] = useState(prefersReducedMotion);

  // Follow the reduced-motion setting live: the scene remounts as a still frame or as animated.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Load and mount when near the viewport
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (!hasWebGL()) {
      setFailed(true);
      return;
    }
    let cancelled = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        whenQuiet()
          .then(() => import("./three"))
          .then(({ mountScene }) => {
            if (cancelled || !canvas.current) return;
            handle.current = mountScene(canvas.current, { variant, still });
            handle.current.setProgress(latest.current);
            if (latestData.current !== undefined) handle.current.setData(latestData.current);
            setReady(true);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);

    const ro = new ResizeObserver(() => handle.current?.resize());
    ro.observe(el);

    // Follow the light/dark toggle
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
  }, [variant, still]);

  // React state drives the scene
  useEffect(() => {
    if (progress === undefined) return;
    latest.current = progress;
    handle.current?.setProgress(progress);
  }, [progress]);
  useEffect(() => {
    latestData.current = data;
    if (data !== undefined) handle.current?.setData(data);
  }, [data]);

  // Scroll drives the scene
  useEffect(() => {
    if (controlled) return;
    // Below lg the target (e.g. a vertical list) may run long past the scene; follow the scene itself there.
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const target = (wide ? progressTarget?.current : null) ?? wrap.current;
    if (!target) return;
    const st = ScrollTrigger.create({
      trigger: target,
      start: target === wrap.current && progressTarget ? "top 85%" : start,
      end: target === wrap.current && progressTarget ? "bottom 35%" : end,
      onUpdate: (self) => {
        latest.current = self.progress;
        handle.current?.setProgress(self.progress);
      },
    });
    return () => st.kill();
  }, [progressTarget, start, end, controlled]);

  // A gentle tilt toward the mouse, only on devices with a real pointer
  useEffect(() => {
    const el = wrap.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const section = el.closest("section") ?? el;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = ((e.clientY - r.top) / r.height) * 2 - 1;
      handle.current?.setPointer(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    };
    const leave = () => handle.current?.setPointer(0, 0);
    section.addEventListener("pointermove", move as EventListener);
    section.addEventListener("pointerleave", leave);
    return () => {
      section.removeEventListener("pointermove", move as EventListener);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className={`relative w-full ${className}`}>
      {/* On failure the reserved space stays, so nothing below jumps; only the canvas goes. */}
      {!failed && <canvas
        ref={canvas}
        // soft fade at the bottom so the contact shadow never ends on a hard edge
        style={{ maskImage: "linear-gradient(to bottom, #000 88%, transparent)" }}
        className={`h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />}
    </div>
  );
}
