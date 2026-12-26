/**
 * Projects as the pages see them. The API (GET /api/projects, ApiProject in contract.ts) is the
 * source; the static case studies in src/data/caseStudies*.ts fill in older projects that have
 * no case study in the database yet. `toWork()` merges both into one view model per language.
 */
import type { ApiProject, CaseStudyContent, Owner, Lang } from "@/lib/contract";
import { findLocalizedCaseStudy, localizeProject } from "@/data/caseStudies.en";
import type { Accent } from "@/data/site";

/** The older, smaller project shape some components still use (home page cards). */
export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  websiteUrl: string | null;
  technologies: string[];
  images?: { url: string; imageUrl?: string }[];
  featured: boolean;
}

export interface GalleryProject {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string | null;
  websiteUrl: string | null;
  technologies: string[];
  /** Project accent (tag + rule over the 3D name). */
  accent?: Accent;
  /** Who made it; shown under the description when set. */
  owner?: Owner;
  /** Path segment for /project/:key, when it differs from the id (slug). */
  key?: string;
}

// Optimizes Cloudinary URLs; passes through anything else (e.g. /api/images/:id).
export function getOptimizedCloudinaryUrl(url: string, width: number = 600): string {
  if (!url || !url.includes("cloudinary.com")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

export function imageOf(project: Pick<Project, "imageUrl" | "images">, width: number) {
  const raw = project.imageUrl || project.images?.[0]?.url || project.images?.[0]?.imageUrl || "";
  return raw ? getOptimizedCloudinaryUrl(raw, width) : "";
}

export function toGalleryProject(p: Project): GalleryProject {
  const kind = kindOf(p.category);
  const extra = p as Project & { owner?: Owner; slug?: string };
  return {
    owner: extra.owner,
    key: extra.slug || p.id,
    id: p.id,
    title: p.title,
    category: p.category,
    description: p.description,
    image: imageOf(p, 1200) || null,
    websiteUrl: p.websiteUrl,
    technologies: p.technologies,
    accent: kindAccent[kind],
  };
}

/* ------------------------------------------------------------ kinds */

/** What a project is, for the sentence filter. Read from the free-text category. */
export type WorkKind = "web" | "app" | "automation" | "other";

export const kindAccent: Record<WorkKind, Accent> = {
  web: "tomato",
  app: "cobalt",
  automation: "pool",
  other: "apricot",
};

export function kindOf(category: string | undefined | null): WorkKind {
  const c = (category ?? "").toLocaleLowerCase("cs");
  if (/automat|skript|script|bot\b|integrac|integrat|fakturac|invoic/.test(c)) return "automation";
  if (/aplikac|\bapp|mobil|systém|system|nástroj|tool|prototyp|prototype|dashboard|interní|internal/.test(c)) return "app";
  if (/web|e-shop|eshop|shop|stránk|site|landing|prezentac/.test(c)) return "web";
  return "other";
}

/* ------------------------------------------------------------ view model */

/** Project as returned by the API; older rows may miss the newer fields. */
export type RawProject = Partial<ApiProject> &
  Pick<ApiProject, "id" | "title"> & {
    images?: { url?: string; imageUrl?: string; order?: number; alt?: string | null }[];
    order?: number;
  };

export interface WorkCase extends CaseStudyContent {
  /** "Klientský projekt", "Prototyp", ... from the static file, if any. */
  label?: string;
  extra?: "phone" | "sheets";
}

export interface Work {
  id: string;
  /** Path segment for /project/:id (slug when there is one). */
  key: string;
  /** Full title as stored, e.g. "Hodinový manžel - Web pro řemeslníka". */
  title: string;
  /** Just the name, before " - ". */
  name: string;
  category: string;
  kind: WorkKind;
  accent: Accent;
  owner: Owner;
  summary: string;
  description: string;
  client: string;
  field: string;
  year: string;
  role: string;
  image: string | null;
  images: { url: string; alt: string }[];
  websiteUrl: string | null;
  technologies: string[];
  featured: boolean;
  order: number;
  caseStudy: WorkCase | null;
}

const nonEmpty = (s: string | null | undefined) => (s && s.trim() ? s.trim() : "");
const first = (...xs: (string | null | undefined)[]) => xs.map(nonEmpty).find(Boolean) ?? "";

function hasContent(c: Partial<CaseStudyContent> | null | undefined): c is CaseStudyContent {
  return !!c && ((c.problem?.length ?? 0) > 0 || (c.built?.length ?? 0) > 0 || !!nonEmpty(c.how));
}

function mergeCase(base: CaseStudyContent, over: Partial<CaseStudyContent> | undefined): CaseStudyContent {
  if (!over) return base;
  return {
    problem: over.problem?.length ? over.problem : base.problem,
    built: over.built?.length ? over.built : base.built,
    how: nonEmpty(over.how) || base.how,
    results: over.results?.length ? over.results : base.results,
    note: nonEmpty(over.note) || base.note,
    quote: over.quote ?? base.quote,
  };
}

/** One project in the page's language: API fields first, `en` overrides on /en, static case studies as fallback. */
export function toWork(raw: RawProject, lang: Lang): Work {
  const en = lang === "en" ? raw.en ?? null : null;
  const czTitle = raw.title;
  const stat = findLocalizedCaseStudy(raw.id, czTitle, lang);
  // the static English titles/descriptions for older projects
  const legacy =
    lang === "en" ? localizeProject({ title: czTitle, category: raw.category ?? "", description: raw.description ?? "" }, lang) : null;

  const title = first(en?.title, legacy?.title, czTitle);
  const category = first(en?.category, legacy?.category, raw.category);
  const description = first(en?.description, legacy?.description, raw.description);
  const summary =
    lang === "en"
      ? first(en?.summary, stat?.summary, en?.description, legacy?.description !== raw.description ? legacy?.description : "", raw.summary, description)
      : first(raw.summary, stat?.summary, description);

  let caseStudy: WorkCase | null = null;
  if (hasContent(raw.caseStudy)) {
    const merged = lang === "en" ? mergeCase(raw.caseStudy, en?.caseStudy) : raw.caseStudy;
    caseStudy = { ...merged, label: stat?.kind, extra: stat?.extra };
  } else if (stat) {
    caseStudy = {
      problem: stat.problem,
      built: stat.built,
      how: stat.how,
      results: stat.results,
      note: stat.note,
      quote: stat.quote,
      label: stat.kind,
      extra: stat.extra,
    };
  }

  const images: Work["images"] = [];
  const seen = new Set<string>();
  const add = (url: string | undefined | null) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    images.push({ url, alt: title });
  };
  add(raw.imageUrl);
  [...(raw.images ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).forEach((img) => add(img.url || img.imageUrl));

  const rawSite = stat && stat.website !== undefined ? stat.website : raw.websiteUrl ?? null;
  const websiteUrl = rawSite && rawSite !== "#" ? rawSite : null;
  const kind = kindOf(raw.category || category);

  return {
    id: raw.id,
    key: nonEmpty(raw.slug) || raw.id,
    title,
    name: title.split(" - ")[0].trim(),
    category,
    kind,
    accent: kindAccent[kind],
    owner: raw.owner ?? "studio",
    summary,
    description,
    client: first(lang === "en" ? "" : raw.client, stat?.client, raw.client),
    field: first(en?.field, lang === "en" ? "" : raw.field, stat?.field, raw.field),
    year: first(raw.year, stat?.year),
    role: first(en?.role, lang === "en" ? "" : raw.role, stat?.role, raw.role),
    image: images[0]?.url ?? null,
    images,
    websiteUrl,
    technologies: raw.technologies ?? [],
    featured: !!raw.featured,
    order: raw.order ?? 0,
    caseStudy,
  };
}

/** Image URL sized for a slot (Cloudinary only, others pass through). */
export const sized = (url: string | null, width: number) => (url ? getOptimizedCloudinaryUrl(url, width) : null);

/** Featured first, then the admin's order. */
export function sortWork(list: Work[]) {
  return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

/* ------------------------------------------------------------ filter */

export type WhoFilter = "all" | "denis" | "ondrej";
export type WhatFilter = "all" | WorkKind;

/** Joint studio work counts for both founders. */
export function matches(w: Work, what: WhatFilter, who: WhoFilter) {
  if (what !== "all" && w.kind !== what) return false;
  if (who !== "all" && w.owner !== who && w.owner !== "studio") return false;
  return true;
}
