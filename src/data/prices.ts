/**
 * The price list (/cenik): one row per kind of work. The numbers come from the calculator
 * (src/lib/estimate.ts) and the care plans, so there is one place to change them.
 */
import { DESIGN, KINDS, TIMELINE, formatKc, formatRange, typical, type Kind } from "@/lib/estimate";
import { CARE_PATH, carePlans, priceOf } from "./carePlan";
import type { Faq } from "./pages";

export interface PriceRow {
  id: Kind | "pece";
  title: string;
  text: string;
  /** Starting price in CZK */
  from: number;
  monthly?: boolean;
  /** What a usual smaller project of this kind comes to */
  typical?: string;
  typicalNote?: string;
  page: string;
  inquiry: string;
}

const base = (id: Kind) => KINDS.find((k) => k.id === id)!.base;

export const priceRows: PriceRow[] = [
  {
    id: "web",
    title: "Prezentační web",
    text: "Jedna stránka nebo menší firemní web s kontaktním formulářem.",
    from: base("web"),
    typical: formatRange(typical("web")),
    typicalNote: "do 5 stránek, s návrhem grafiky",
    page: "/sluzby/weby",
    inquiry: "/poptavka?typ=web",
  },
  {
    id: "eshop",
    title: "E-shop",
    text: "Prodej zboží nebo služeb online, produkty si spravujete sami.",
    from: base("eshop"),
    typical: formatRange(typical("eshop")),
    typicalNote: "50 až 500 produktů, bez napojení navíc",
    page: "/obory/e-shopy",
    inquiry: "/poptavka?typ=eshop",
  },
  {
    id: "app",
    title: "Mobilní aplikace",
    text: "Jedna aplikace pro iPhone i Android.",
    from: base("app"),
    typical: formatRange(typical("app")),
    typicalNote: "6 až 15 obrazovek, bez funkcí navíc",
    page: "/sluzby/mobilni-aplikace",
    inquiry: "/poptavka?typ=app",
  },
  {
    id: "system",
    title: "Interní systém a automatizace",
    text: "Docházka, směny, evidence zakázek, fakturace, propojení nástrojů.",
    from: base("system"),
    typical: formatRange(typical("system")),
    typicalNote: "dvě až čtyři části, bez napojení navíc",
    page: "/sluzby/interni-systemy",
    inquiry: "/poptavka?typ=system",
  },
  {
    id: "pece",
    title: "Péče o web",
    text: "Hosting, zálohy, aktualizace a úpravy. I pro weby od jiných dodavatelů.",
    from: priceOf(carePlans[0]),
    monthly: true,
    page: CARE_PATH,
    inquiry: CARE_PATH,
  },
];

/** The features that move the price of a website, from the calculator. */
export const webExtras = KINDS.find((k) => k.id === "web")!.features.map((f) => ({ label: f.label, hint: f.hint, price: f.price }));

const web = KINDS.find((k) => k.id === "web")!;
const pct = (n: number) => `${Math.round(n * 100)} %`;

export const priceFaq: Faq[] = [
  {
    q: "Kolik stojí web?",
    a: `Jednoduchý prezentační web začíná na ${formatKc(web.base)}. Web do 5 stránek s návrhem grafiky vychází obvykle na ${formatRange(typical("web"))}. Pevnou cenu znáte předem.`,
  },
  {
    q: "Kolik stojí e-shop?",
    a: `E-shop začíná na ${formatKc(base("eshop"))}. S 50 až 500 produkty a návrhem grafiky vychází obvykle na ${formatRange(typical("eshop"))}, k tomu platební brána, doprava nebo napojení na účetnictví podle potřeby.`,
  },
  {
    q: "Co cenu zvyšuje a co ji sníží?",
    a: `Cenu zvyšuje víc stránek a funkce navíc, u e-shopů, aplikací a systémů i přednostní termín do měsíce (o ${pct(TIMELINE[0].factor - 1)}). Sníží ji, když máte vlastní logo a barvy nebo hotový design: návrh od nuly přidává ${pct(DESIGN[0].factor)}, nejméně 3 000 Kč.`,
  },
  {
    q: "Kdy a jak se platí?",
    a: "Záloha 40 % před začátkem prací, zbytek po dokončení a předání. Platíte převodem na fakturu.",
  },
  {
    q: "Jsou ceny s DPH?",
    a: "Nejsme plátci DPH. Cena, kterou vidíte, je konečná a žádná daň se k ní nepřičítá.",
  },
  {
    q: "Může se cena během práce změnit?",
    a: "Pevná cena z nabídky platí pro domluvený rozsah. Když budete chtít něco navíc, řekneme vám cenu dřív, než na tom začneme pracovat.",
  },
];

export const priceMeta = {
  h1: "Ceník webů a aplikací",
  metaTitle: "Ceník: kolik stojí web, e-shop a aplikace",
  description: `Web od ${formatKc(base("web"))}, e-shop od ${formatKc(base("eshop"))}, mobilní aplikace od ${formatKc(base("app"))}. Co je v ceně, co ji zvyšuje a kdy se platí. Pevná cena předem.`,
};
