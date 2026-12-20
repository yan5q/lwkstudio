/**
 * Clickable demo sites, one per industry (/ukazky/<industry slug>).
 * Every business here is made up. The demos show what a site can do, not a real client.
 */
import { industries, serviceBySlug } from "./pages";

export interface DemoInfo {
  /** Same slug as the industry page */
  slug: string;
  /** The made-up business the demo is built around */
  business: string;
  /** What kind of site it is, one short line */
  kind: string;
  /** What a visitor can click through */
  tryIt: string[];
  /** Two colours for the overview card: background and ink */
  swatch: [string, string];
}

export const demos: DemoInfo[] = [
  {
    slug: "remeslnici",
    business: "Rekonstrukce Vrba",
    kind: "Web řemeslné firmy s realizacemi a poptávkou",
    tryIt: ["Filtr realizací podle typu práce", "Orientační kalkulačka ceny", "Poptávka s fotkou z telefonu"],
    swatch: ["#1f2a24", "#e8ff5a"],
  },
  {
    slug: "gastro",
    business: "Pivnice Na Mlýnku",
    kind: "Web hospody s denním menu a rezervací stolu",
    tryIt: ["Denní menu po dnech v týdnu", "Stálý lístek s filtrem", "Rezervace stolu na čas"],
    swatch: ["#f3ead8", "#7a2e12"],
  },
  {
    slug: "e-shopy",
    business: "Pražírna Kopec",
    kind: "E-shop malé pražírny kávy",
    tryIt: ["Filtr podle chuti a přípravy", "Detail produktu s gramáží", "Funkční košík a pokladna"],
    swatch: ["#efe9e1", "#2b1d14"],
  },
  {
    slug: "prezentacni-weby",
    business: "Účetní kancelář Rovnováha",
    kind: "Prezentační web služby s ceníkem",
    tryIt: ["Přepínač ceníku pro OSVČ a firmy", "Časté otázky", "Kontaktní formulář"],
    swatch: ["#eef1f6", "#1d3b6e"],
  },
  {
    slug: "realitni-makleri",
    business: "Tereza Holá, reality",
    kind: "Web realitní makléřky s vlastní nabídkou",
    tryIt: ["Nabídka s filtrem a řazením", "Detail nemovitosti", "Odhad ceny pro prodávající"],
    swatch: ["#f7f4ef", "#1b1b1b"],
  },
  {
    slug: "autoservisy",
    business: "Autoservis Pístek",
    kind: "Web autoservisu s objednáním a poptávkou dílů",
    tryIt: ["Objednání do servisu na termín", "Poptávka dílu podle vozu", "Ceník servisních úkonů"],
    swatch: ["#111316", "#ff5b1f"],
  },
  {
    slug: "doprava-a-kuryri",
    business: "Rychlík kurýři",
    kind: "Interní aplikace na plánování směn",
    tryIt: ["Týdenní rozpis směn", "Pohled admina a řidiče", "Neobsazené směny na jeden klik"],
    swatch: ["#0f1a2b", "#5ad1ff"],
  },
  {
    slug: "salony-krasy",
    business: "Salon Zrcadlo",
    kind: "Web kadeřnictví s online rezervací",
    tryIt: ["Výběr služby a kadeřnice", "Volné termíny v kalendáři", "Ceník podle délky vlasů"],
    swatch: ["#f4ece8", "#5b2a3a"],
  },
  {
    slug: "ubytovani",
    business: "Chalupa Pod Smrkem",
    kind: "Web penzionu s kalendářem obsazenosti",
    tryIt: ["Pokoje s vybavením", "Kalendář volných termínů", "Výpočet ceny pobytu"],
    swatch: ["#e7ece4", "#24402f"],
  },
];

export const demoBySlug = (slug?: string) => demos.find((d) => d.slug === slug);

/** Link to the price wizard, opened at the right project type with the industry filled in */
export function inquiryForIndustry(slug: string) {
  const ind = industries.find((i) => i.slug === slug);
  if (!ind) return "/poptavka";
  const main = serviceBySlug(ind.services[0])!;
  const typ = ind.slug === "e-shopy" ? "eshop" : new URLSearchParams(main.inquiry.split("?")[1]).get("typ") ?? "web";
  return `/poptavka?typ=${typ}&obor=${encodeURIComponent(ind.name)}`;
}
