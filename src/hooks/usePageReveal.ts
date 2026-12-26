import type { RefObject } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { isServerPage } from "@/lib/firstPage";

gsap.registerPlugin(useGSAP, SplitText);

/**
 * The subpage version of the hero entrance: the page title rises line by line out of a mask,
 * `[data-reveal]` elements settle in after it, and `[data-reveal-photo]` opens from the bottom.
 * Plays once on mount; with reduced motion everything is simply there.
 */
export function usePageReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      // already on screen as server HTML; index.css gives it a light entrance
      if (isServerPage(window.location.pathname)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = scope.current?.querySelector("[data-reveal-title]");
        const split = title
          ? SplitText.create(title, {
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              // undo the split once played: the masks would clip descenders and accents
              onSplit: (self) =>
                gsap.from(self.lines, { yPercent: 120, duration: 0.9, stagger: 0.08, ease: "expo.out", onComplete: () => self.revert() }),
            })
          : null;
        if (scope.current?.querySelector("[data-reveal-photo]")) {
          gsap.from("[data-reveal-photo]", {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.1,
            ease: "expo.inOut",
          });
        }
        if (scope.current?.querySelector("[data-reveal]")) {
          // hero steps 100–150 ms apart (brand manual 04.11)
          gsap.from("[data-reveal]", { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.12, delay: 0.3, ease: "expo.out" });
        }
        return () => split?.revert();
      });
    },
    { scope },
  );
}
