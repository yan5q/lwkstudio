/**
 * Price model for the inquiry wizard. Starting prices match the price list on the
 * site (web from 8 000 Kč, mobile app from 25 000 Kč); the rest are rough adders so
 * the visitor gets an honest range before the first call, not a binding offer.
 */
import type { Accent } from "@/data/site";

export type Kind = "web" | "eshop" | "app" | "system";

export interface Option {
  id: string;
  label: string;
  hint?: string;
}

export interface Feature extends Option {
  price: number;
}

export interface KindDef {
  id: Kind;
  label: string;
  description: string;
  base: number;
  sizeQuestion: string;
  sizes: (Option & { factor: number })[];
  features: Feature[];
}

export const KINDS: KindDef[] = [
  {
    id: "web",
    label: "Web",
    description: "Prezentační nebo firemní web, landing page",
    base: 8000,
    sizeQuestion: "Kolik stránek bude web mít?",
    sizes: [
      { id: "s", label: "Jedna stránka", hint: "Landing page, vše na jednom místě", factor: 1 },
      { id: "m", label: "Do 5 stránek", hint: "Úvod, služby, reference, o nás, kontakt", factor: 1.5 },
      { id: "l", label: "6 až 15 stránek", hint: "Víc služeb nebo poboček, každá se svou stránkou", factor: 2.5 },
      { id: "xl", label: "Víc než 15 stránek", hint: "Rozsáhlý web, katalog, magazín", factor: 4 },
    ],
    features: [
      { id: "cms", label: "Úpravy obsahu bez programátora", hint: "Texty, fotky a ceny si měníte sami", price: 6000 },
      { id: "blog", label: "Blog nebo aktuality", price: 4000 },
      { id: "booking", label: "Online rezervace", hint: "Termíny, kapacity, potvrzovací e-maily", price: 8000 },
      { id: "gallery", label: "Galerie a reference", price: 2000 },
      { id: "lang", label: "Další jazyk", price: 5000 },
      { id: "accounts", label: "Přihlášení zákazníků", price: 10000 },
      { id: "pay", label: "Platby kartou", price: 8000 },
      { id: "integration", label: "Napojení na jiný systém", hint: "Rezervační systém, CRM, Google Sheets", price: 8000 },
    ],
  },
  {
    id: "eshop",
    label: "E-shop",
    description: "Prodej zboží nebo služeb online",
    base: 20000,
    sizeQuestion: "Kolik produktů budete prodávat?",
    sizes: [
      { id: "s", label: "Do 50 produktů", factor: 1 },
      { id: "m", label: "50 až 500 produktů", factor: 1.4 },
      { id: "l", label: "Víc než 500 produktů", hint: "Obvykle s importem z feedu nebo skladu", factor: 2 },
    ],
    features: [
      { id: "pay", label: "Platby kartou a převodem", hint: "Platební brána (Comgate, GoPay, Stripe)", price: 5000 },
      { id: "shipping", label: "Doprava", hint: "Zásilkovna, PPL, osobní odběr", price: 5000 },
      { id: "invoice", label: "Faktury a účetnictví", hint: "Fakturoid, iDoklad, Pohoda", price: 8000 },
      { id: "variants", label: "Varianty produktů", hint: "Velikosti, barvy, příchutě", price: 4000 },
      { id: "coupons", label: "Slevové kódy", price: 3000 },
      { id: "import", label: "Import produktů", hint: "XML feed, Excel, sklad", price: 6000 },
      { id: "accounts", label: "Zákaznické účty", price: 6000 },
      { id: "lang", label: "Další jazyk a měna", price: 8000 },
    ],
  },
  {
    id: "app",
    label: "Mobilní aplikace",
    description: "Aplikace pro iPhone a Android",
    base: 25000,
    sizeQuestion: "Kolik obrazovek aplikace zhruba bude mít?",
    sizes: [
      { id: "s", label: "Do 5 obrazovek", hint: "Jedna hlavní funkce", factor: 1 },
      { id: "m", label: "6 až 15 obrazovek", factor: 1.8 },
      { id: "l", label: "Víc než 15 obrazovek", factor: 3 },
    ],
    features: [
      { id: "login", label: "Přihlášení uživatelů", price: 8000 },
      { id: "push", label: "Push notifikace", price: 6000 },
      { id: "pay", label: "Platby v aplikaci", price: 12000 },
      { id: "offline", label: "Funguje i bez internetu", price: 10000 },
      { id: "map", label: "Mapa a poloha", price: 6000 },
      { id: "admin", label: "Administrace obsahu", hint: "Webové rozhraní, kde měníte obsah aplikace", price: 15000 },
      { id: "chat", label: "Chat nebo zprávy", price: 15000 },
      { id: "store", label: "Zveřejnění v App Store a Google Play", price: 5000 },
    ],
  },
  {
    id: "system",
    label: "Webová aplikace a automatizace",
    description: "Interní systém, rezervace, evidence, propojení nástrojů, projekt na míru",
    base: 30000,
    sizeQuestion: "Jak velký systém potřebujete?",
    sizes: [
      { id: "s", label: "Jedna hlavní věc", hint: "Například docházka nebo evidence zakázek", factor: 1 },
      { id: "m", label: "Dvě až čtyři části", hint: "Například zakázky, sklad a fakturace", factor: 1.8 },
      { id: "l", label: "Víc částí a oddělení", factor: 3 },
    ],
    features: [
      { id: "roles", label: "Uživatelské role a práva", price: 8000 },
      { id: "reports", label: "Přehledy a exporty", hint: "Grafy, Excel, PDF", price: 10000 },
      { id: "integration", label: "Napojení na účetnictví nebo API", price: 12000 },
      { id: "email", label: "E-mailová upozornění", price: 4000 },
      { id: "mobile", label: "Pohodlné ovládání z mobilu", price: 8000 },
      { id: "import", label: "Převod dat z Excelu", price: 6000 },
      { id: "docs", label: "Dokumenty a podpisy", hint: "Generování smluv, PDF, online podpis", price: 10000 },
    ],
  },
];

/** Service colour of each kind (manual 02.2): web = Tomato, apps = Cobalt, automations = Pool. */
export const KIND_ACCENT: Record<Kind, Accent> = { web: "tomato", eshop: "tomato", app: "cobalt", system: "pool" };

/** English names for the kinds (the calculator itself is Czech; the English contact page shows a teaser). */
export const KIND_EN: Record<Kind, { label: string; description: string }> = {
  web: { label: "Website", description: "Company site or landing page" },
  eshop: { label: "Online shop", description: "Sell goods or services online" },
  app: { label: "Mobile app", description: "For iPhone and Android" },
  system: { label: "Web app or automation", description: "Internal tools, bookings, connected systems" },
};

/** A typical small project of a kind: second size, design from scratch, own texts. */
export const typical = (kind: Kind) => {
  const k = KINDS.find((x) => x.id === kind)!;
  return estimate({ kind, size: (k.sizes[1] ?? k.sizes[0]).id, features: [], design: "full", content: "own", timeline: "normal" })!;
};

export const DESIGN: (Option & { factor: number })[] = [
  { id: "full", label: "Navrhněte ho celý", hint: "Grafiku připravíme od začátku podle vašeho oboru", factor: 0.15 },
  { id: "brand", label: "Mám logo a barvy", hint: "Navážeme na vaši existující značku", factor: 0.08 },
  { id: "ready", label: "Mám hotový design", hint: "Figma nebo jiné podklady od grafika", factor: 0 },
];

export const CONTENT: (Option & { price: number })[] = [
  { id: "own", label: "Texty a fotky dodám", price: 0 },
  { id: "help", label: "Potřebuji pomoct s texty", hint: "Texty napíšeme podle krátkého rozhovoru", price: 3000 },
];

/** The rush factor does not apply to websites (see estimate): a simple one is done within a week anyway. */
export const TIMELINE: (Option & { factor: number })[] = [
  { id: "asap", label: "Co nejdřív, do měsíce", hint: "Přednostní termín", factor: 1.2 },
  { id: "normal", label: "Během 1 až 3 měsíců", factor: 1 },
  { id: "flex", label: "Nespěchá to", factor: 1 },
];

export interface Answers {
  kind: Kind | null;
  size: string | null;
  features: string[];
  design: string | null;
  content: string | null;
  timeline: string | null;
}

export const emptyAnswers: Answers = { kind: null, size: null, features: [], design: null, content: null, timeline: null };

const round = (n: number) => Math.round(n / 1000) * 1000;

export function estimate(a: Answers): { low: number; high: number } | null {
  const kind = KINDS.find((k) => k.id === a.kind);
  if (!kind) return null;
  const size = kind.sizes.find((s) => s.id === a.size) ?? kind.sizes[0];
  let total = kind.base * size.factor;
  total += kind.features.filter((f) => a.features.includes(f.id)).reduce((sum, f) => sum + f.price, 0);
  const design = DESIGN.find((d) => d.id === a.design);
  if (design) total += Math.max(design.factor ? 3000 : 0, total * design.factor);
  total += CONTENT.find((c) => c.id === a.content)?.price ?? 0;
  if (kind.id !== "web") total *= TIMELINE.find((t) => t.id === a.timeline)?.factor ?? 1;
  const low = round(total);
  return { low, high: round(total * 1.3) };
}

export const formatKc = (n: number) => `${n.toLocaleString("cs-CZ")} Kč`;
export const formatRange = (r: { low: number; high: number }) =>
  `${r.low.toLocaleString("cs-CZ")} až ${formatKc(r.high)}`;

/** Human-readable answers for the email. */
export function describe(a: Answers): { label: string; value: string }[] {
  const kind = KINDS.find((k) => k.id === a.kind);
  if (!kind) return [];
  const out = [{ label: "Typ projektu", value: kind.label }];
  const size = kind.sizes.find((s) => s.id === a.size);
  if (size) out.push({ label: "Rozsah", value: size.label });
  const feats = kind.features.filter((f) => a.features.includes(f.id)).map((f) => f.label);
  out.push({ label: "Funkce", value: feats.length ? feats.join(", ") : "Jen základ" });
  const pick = <T extends Option>(list: T[], id: string | null) => list.find((x) => x.id === id)?.label;
  const design = pick(DESIGN, a.design), content = pick(CONTENT, a.content), timeline = pick(TIMELINE, a.timeline);
  if (design) out.push({ label: "Design", value: design });
  if (content) out.push({ label: "Obsah", value: content });
  if (timeline) out.push({ label: "Termín", value: timeline });
  return out;
}
