import { useLayoutEffect, type CSSProperties } from "react";
import type { ServiceSlug } from "@/data/pages";
import type { Accent } from "@/data/site";

/**
 * Service colours (brand manual 02.2), used as each page's single lead accent:
 * web Tomato, apps Cobalt, individual projects and automation Pool (care is Butter).
 */
export const serviceLead: Record<ServiceSlug, Accent> = {
  weby: "tomato",
  "mobilni-aplikace": "cobalt",
  "interni-systemy": "pool",
};

/**
 * Lets the 3D scenes and tool shelves (which read --lead from <html>, see readPalette in
 * three/scenes.ts) follow the page's lead accent while the page is mounted. Runs as a layout
 * effect so it is set before the scenes read their palette.
 */
export function useSceneAccent(accent: Accent) {
  useLayoutEffect(() => {
    if (accent === "tomato") return;
    const root = document.documentElement;
    const before = root.style.getPropertyValue("--lead");
    root.style.setProperty("--lead", `var(--${accent})`);
    return () => {
      if (before) root.style.setProperty("--lead", before);
      else root.style.removeProperty("--lead");
    };
  }, [accent]);
}

/** The page's lead accent, set on the page root (brand: one lead accent per page). */
export const leadStyle = (accent: Accent): CSSProperties => ({ ["--lead" as string]: `var(--${accent})` });
