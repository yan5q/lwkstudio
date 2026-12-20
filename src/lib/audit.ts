// Shapes shared by the free web audit's API (api/lib/audit.ts) and its page.

export type CheckState = "good" | "warn" | "bad";

export interface AuditCheck {
  id: string;
  label: string;
  state: CheckState;
  /** one short sentence on what was found */
  detail: string;
}

export interface AuditMetric {
  id: string;
  label: string;
  /** as Lighthouse shows it, e.g. "2,4 s" */
  value: string;
  state: CheckState;
}

export interface AuditIssue {
  title: string;
  /** e.g. "Úspora 1,2 s" */
  savings?: string;
  category: "performance" | "seo" | "accessibility" | "best-practices";
}

export interface AuditScores {
  performance: number | null;
  seo: number | null;
  accessibility: number | null;
  bestPractices: number | null;
}

export interface AuditResult {
  id: string;
  url: string;
  finalUrl: string;
  /** ISO time of the measurement */
  at: string;
  /** false when Google PageSpeed could not be reached and only the basic checks ran */
  lighthouse: boolean;
  scores: AuditScores;
  metrics: AuditMetric[];
  issues: AuditIssue[];
  checks: AuditCheck[];
  /** the page as a phone showed it, a data: URL (jpeg), when Lighthouse ran */
  screenshot: string | null;
}

export const scoreState = (s: number | null): CheckState =>
  s == null ? "warn" : s >= 90 ? "good" : s >= 50 ? "warn" : "bad";

export const SCORE_LABELS: Record<keyof AuditScores, string> = {
  performance: "Rychlost na mobilu",
  seo: "SEO",
  accessibility: "Přístupnost",
  bestPractices: "Zabezpečení a technika",
};
