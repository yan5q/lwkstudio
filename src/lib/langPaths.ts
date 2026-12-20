/**
 * Two languages: Czech at the root (/...) and English under /en (/en, /en/about, ...).
 *
 * The language comes from the URL, never from state, so every page has one address per
 * language that crawlers, link previews and the server's meta injection all agree on.
 * Only the pages listed in EN_PATHS exist in English; Czech-only pages (industries, demos,
 * free tools, client zone) link to the English home from the language switch.
 *
 * Plain functions with no React imports: the server uses them too (api/lib/pageMeta.ts).
 */
export type Lang = "cs" | "en";

/** Czech paths that have an English twin at /en + path ("/" becomes "/en"). */
export const EN_PATHS = ["/", "/about", "/projects", "/services", "/contact", "/blog"] as const;

export const langOfPath = (pathname: string): Lang =>
  pathname === "/en" || pathname.startsWith("/en/") ? "en" : "cs";

const hasEnglishTwin = (csPath: string) =>
  (EN_PATHS as readonly string[]).includes(csPath) || /^\/project\/[^/]+$/.test(csPath) || /^\/blog\/[^/]+$/.test(csPath);

/** The same page in the other language, or that language's home when it has no twin. */
export function switchPath(pathname: string, to: Lang): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (to === "en") {
    if (langOfPath(clean) === "en") return clean;
    return hasEnglishTwin(clean) ? (clean === "/" ? "/en" : `/en${clean}`) : "/en";
  }
  if (langOfPath(clean) === "cs") return clean;
  return clean.slice(3) || "/";
}

/** A path inside the site in the given language: lp("/contact", "en") is "/en/contact". */
export const lp = (path: string, lang: Lang) => (lang === "en" ? (path === "/" ? "/en" : `/en${path}`) : path);

/**
 * hreflang alternates for a path: both languages plus x-default (Czech) when the page has
 * an English twin, nothing otherwise. Shared by the browser (SEO) and the server (pageMeta).
 */
export function alternatesFor(pathname: string): { hreflang: string; path: string }[] {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const cs = langOfPath(clean) === "cs" ? clean : switchPath(clean, "cs");
  if (!hasEnglishTwin(cs)) return [];
  const en = switchPath(cs, "en");
  return [
    { hreflang: "cs", path: cs },
    { hreflang: "en", path: en },
    { hreflang: "x-default", path: cs },
  ];
}
