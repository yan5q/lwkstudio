/** React side of the two languages. Paths and rules are in langPaths.ts. */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { langOfPath, type Lang } from "./langPaths";

export * from "./langPaths";

export function useLang(): Lang {
  return langOfPath(useLocation().pathname);
}

/** Pick this language's strings from a { cs, en } pair. */
export function useT<T>(dict: { cs: T; en: T }): T {
  return dict[useLang()];
}

/** Keep <html lang> in step with the page, for screen readers, translation prompts and hyphenation. */
export function useHtmlLang() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
}

