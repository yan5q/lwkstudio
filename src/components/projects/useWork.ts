import { useCallback, useMemo, useState } from "react";
import { sortWork, toWork, type RawProject, type Work } from "@/lib/projects";
import type { Lang } from "@/lib/contract";
import { useJson } from "./useJson";

export type LoadState = "loading" | "ready" | "offline";

/** All projects from GET /api/projects, merged and localized. Never throws: a failed call is "offline". */
export function useWork(lang: Lang) {
  const [attempt, setAttempt] = useState(0);
  const res = useJson<RawProject[]>("/api/projects", attempt);
  const raw = res.kind === "ready" && Array.isArray(res.data) ? res.data : null;
  const state: LoadState = res.kind === "loading" ? "loading" : raw ? "ready" : "offline";
  const work = useMemo<Work[]>(() => sortWork((raw ?? []).map((p) => toWork(p, lang))), [raw, lang]);
  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { work, state, retry };
}
