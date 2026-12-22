/**
 * The page the server sent as finished HTML (see scripts/prerender.mjs and api/worker.ts).
 *
 * On that first page the browser already shows the text and the server already wrote the right
 * head tags, so the entrance animation and the SEO component leave them alone. After the first
 * navigation every page behaves like a normal client-rendered one.
 */
let first: string | null =
  typeof document !== "undefined" && document.documentElement.hasAttribute("data-server") ? window.location.pathname : null;

export function isServerPage(pathname: string): boolean {
  if (first !== null && pathname !== first) first = null;
  return first !== null;
}

/** Follows the reduced-motion setting; false while the page is being pre-rendered. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
