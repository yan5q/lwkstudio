import { useEffect, useState } from "react";

export type Load<T> = { kind: "loading" } | { kind: "ready"; data: T } | { kind: "notFound" } | { kind: "offline" };

/**
 * GET an API endpoint that answers { success, data }. 404 (or success: false) is "notFound",
 * a network or server failure is "offline", so pages can show a calm message, not an error wall.
 * Change `attempt` to try again.
 */
export function useJson<T>(url: string | null, attempt = 0): Load<T> {
  const key = url ? `${url}#${attempt}` : null;
  const [result, setResult] = useState<{ key: string; value: Load<T> } | null>(null);

  useEffect(() => {
    if (!url || !key) return;
    let cancelled = false;
    const done = (value: Load<T>) => !cancelled && setResult({ key, value });
    fetch(url, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        if (res.status === 404) return done({ kind: "notFound" });
        if (!res.ok) return done({ kind: "offline" });
        const body = (await res.json()) as { success?: boolean; data?: T };
        done(body.success && body.data !== undefined ? { kind: "ready", data: body.data } : { kind: "notFound" });
      })
      .catch(() => done({ kind: "offline" }));
    return () => {
      cancelled = true;
    };
  }, [url, key]);

  return result && result.key === key ? result.value : { kind: "loading" };
}
