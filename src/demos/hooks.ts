import { createContext, useCallback, useContext, useState } from "react";

export type Notify = (what: string) => void;
export const NoticeCtx = createContext<Notify>(() => {});

/** Call with a short description of what would have happened, e.g. "Rezervace stolu" */
export const useDemoSubmit = () => useContext(NoticeCtx);

/** A demo's own "pages": switching one scrolls back to the top */
export function useDemoPage<T extends string>(initial: T) {
  const [page, setPage] = useState<T>(initial);
  const go = useCallback((p: T) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);
  return [page, go] as const;
}

export const czk = (n: number) => `${n.toLocaleString("cs-CZ")} Kč`;
