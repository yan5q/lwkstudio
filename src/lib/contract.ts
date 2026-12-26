/**
 * API contract shared by the Cloudflare Worker (api/) and the React app (src/).
 * Every public endpoint answers { success: true, data } or { success: false, error }.
 * Keep this file the single source of truth; change it only together with both sides.
 */

export type PersonId = "denis" | "ondrej";
/** Who made a project: one of the founders, or the studio together. */
export type Owner = PersonId | "studio";
export type Lang = "cs" | "en";

export interface CaseStudyContent {
  /** Výchozí situace: what needed solving. */
  problem: string[];
  /** What was built, in parts. */
  built: { title: string; text: string }[];
  /** How it works inside, one paragraph. */
  how: string;
  /** Results: value = short figure, label = what it means. Only facts that can be shown. */
  results: { value: string; label: string }[];
  /** Honest note, e.g. "this is a prototype". */
  note?: string;
  quote?: { text: string; name: string; role: string };
}

/** English overrides for a project; any field left out falls back to Czech. */
export interface ProjectEn {
  title?: string;
  category?: string;
  description?: string;
  summary?: string;
  field?: string;
  role?: string;
  caseStudy?: Partial<CaseStudyContent>;
}

/** GET /api/projects, GET /api/projects/:idOrSlug */
export interface ApiProject {
  id: string;
  slug: string;
  title: string;
  /** Short category line, e.g. "Web", "Webová aplikace", "Mobilní aplikace", "Automatizace". */
  category: string;
  description: string;
  imageUrl: string | null;
  images: { url: string }[];
  websiteUrl: string | null;
  technologies: string[];
  featured: boolean;
  status: "IN_PROGRESS" | "COMPLETED" | "ON_HOLD";
  order: number;
  owner: Owner;
  client: string;
  /** Industry / field, e.g. "Vinotéka", "Reality". */
  field: string;
  year: string;
  role: string;
  summary: string;
  caseStudy: CaseStudyContent | null;
  en: ProjectEn | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /api/blog?lang=cs, GET /api/blog/:slug */
export interface ApiBlogPost {
  id: string;
  slug: string;
  lang: Lang;
  title: string;
  excerpt: string;
  /** Markdown. Rendered on the client with a small safe renderer (no raw HTML). */
  body: string;
  coverImageUrl: string | null;
  tags: string[];
  author: PersonId;
  status: "draft" | "published";
  publishedAt: string | null;
  readingMinutes: number;
  createdAt: string;
  updatedAt: string;
}

/** POST /api/booking body; `person` picks who takes the call (default "any"). */
export interface BookingRequest {
  startAt: string;
  name: string;
  email: string;
  phone: string;
  channel: "phone" | "meet";
  topic?: string;
  person?: PersonId | "any";
  /** Honeypot */
  website?: string;
}

/** POST /api/contact body. When `slot` is set the message also books that call slot. */
export interface ContactRequest {
  name: string;
  email: string;
  phone?: string;
  message: string;
  service?: string;
  budget?: string;
  slot?: string;
  person?: PersonId | "any";
  website?: string;
}

/** Admin users (two equal managing directors). POST /api/admin/login { email, password } */
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  person: PersonId;
}

/* ---------- outreach dashboard (admin) ---------- */

export const OUTREACH_STAGES = ["found", "contacted", "replied", "requested", "built", "call", "offer", "won", "live", "lost", "optout"] as const;
export type OutreachStage = (typeof OUTREACH_STAGES)[number];

export interface OutreachLead {
  slug: string;
  name: string;
  trade: string;
  town: string;
  email: string;
  phone: string;
  website: string;
  /** the firm's contact form, when the first message goes through it */
  form?: string;
  stage: OutreachStage;
  /** how many times the firm was contacted */
  touches: number;
  /** ISO date or date-time of each contact, oldest first */
  sentAt: string[];
  /** when the firm first answered, in any way */
  repliedAt: string | null;
  /** date of the next follow-up */
  next: string | null;
  score: number;
}

export interface OutreachDetail {
  problems: string[];
  /** the last e-mail sent or prepared */
  lastEmail: string;
  replies: { at: string; text: string }[];
  history: { at: string; text: string }[];
}

/** GET /api/admin/outreach */
export interface OutreachBoard {
  leads: OutreachLead[];
  runs: { id: string; note: string; createdAt: string }[];
  lastSync: string | null;
  /** when the access key was made; null when there is none */
  tokenCreated: string | null;
  /** Gmail address the outreach is sent from */
  mailbox: string;
}
