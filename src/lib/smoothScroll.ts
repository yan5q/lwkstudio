/**
 * Light smooth scrolling for the wheel (Lenis). Touch keeps the phone's own scrolling,
 * keyboard keeps the browser's, and reduced motion turns smoothing off. The lerp is high
 * on purpose: it should take the edge off the wheel steps, not add weight or lag.
 * GSAP's ticker drives it so ScrollTrigger scenes stay in sync with what is on screen.
 */
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function getLenis() {
  return lenis;
}

/** Pages that keep plain scrolling: the admin and the clickable demo sites. */
export const plainScroll = (path: string) => /^\/(admin|ukazky\/)/.test(path);

export function startSmoothScroll() {
  if (lenis || typeof window === "undefined") return () => {};
  // touch keeps the phone's own scrolling, so there is nothing to smooth: skip the work
  if (!window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches) return () => {};
  lenis = new Lenis({
    lerp: 0.16,
    wheelMultiplier: 1,
    smoothWheel: true,
    syncTouch: false,
    anchors: { offset: -96 },
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
    autoRaf: false,
  });
  const instance = lenis;
  instance.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    instance.destroy();
    lenis = null;
  };
}

/** Jump without animation, keeping any scroll that is still settling (used by the endless loop). */
export function shiftScroll(by: number) {
  if (lenis) {
    lenis.targetScroll += by;
    lenis.animatedScroll += by;
  }
  window.scrollTo({ top: window.scrollY + by, behavior: "instant" as ScrollBehavior });
}

/** Back to the top on a new page, without animation. */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

/** Animated scroll to a position; instant when smoothing is off. */
export function scrollToY(top: number) {
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: "smooth" });
}
