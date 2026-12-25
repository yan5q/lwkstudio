/**
 * Clickable demo sites, one per industry (/ukazky/<industry slug>).
 * Every business here is made up. The demos show what a site can do, not a real client.
 */
import { industries, serviceBySlug } from "./pages";
import type { Accent } from "./site";

export interface DemoInfo {
  /** Same slug as the industry page */
  slug: string;
  /** The made-up business the demo is built around */
  business: string;
  /** What kind of site it is, one short line */
  kind: string;
  /** What a visitor can click through */
  tryIt: string[];
  /** The flat brand colour the screenshot sits in */
  accent: Accent;
}

export const demos: DemoInfo[] = [
  {
    slug: "remeslnici",
    business: "Rekonstrukce Vrba",
    kind: "Web řemeslné firmy s realizacemi a poptávkou",
    tryIt: ["Filtr realizací podle typu práce", "Orientační kalkulačka ceny", "Poptávka s fotkou z telefonu"],
    accent: "butter",
  },
  {
    slug: "gastro",
    business: "Pivnice Na Mlýnku",
    kind: "Web hospody s denním menu a rezervací stolu",
    tryIt: ["Denní menu po dnech v týdnu", "Stálý lístek s filtrem", "Rezervace stolu na čas"],
    accent: "tomato",
  },
  {
    slug: "e-shopy",
    business: "Pražírna Kopec",
    kind: "E-shop malé pražírny kávy",
    tryIt: ["Filtr podle chuti a přípravy", "Detail produktu s gramáží", "Funkční košík a pokladna"],
    accent: "cobalt",
  },
  {
    slug: "prezentacni-weby",
    business: "Účetní kancelář Rovnováha",
    kind: "Prezentační web služby s ceníkem",
    tryIt: ["Přepínač ceníku pro OSVČ a firmy", "Časté otázky", "Kontaktní formulář"],
    accent: "apricot",
  },
  {
    slug: "realitni-makleri",
    business: "Tereza Holá, reality",
    kind: "Web realitní makléřky s vlastní nabídkou",
    tryIt: ["Nabídka s filtrem a řazením", "Detail nemovitosti", "Odhad ceny pro prodávající"],
    accent: "pool",
  },
  {
    slug: "autoservisy",
    business: "Autoservis Pístek",
    kind: "Web autoservisu s objednáním a poptávkou dílů",
    tryIt: ["Objednání do servisu na termín", "Poptávka dílu podle vozu", "Ceník servisních úkonů"],
    accent: "bubblegum",
  },
  {
    slug: "doprava-a-kuryri",
    business: "Rychlík kurýři",
    kind: "Interní aplikace na plánování směn",
    tryIt: ["Týdenní rozpis směn", "Pohled admina a řidiče", "Neobsazené směny na jeden klik"],
    accent: "cobalt",
  },
  {
    slug: "salony-krasy",
    business: "Salon Zrcadlo",
    kind: "Web kadeřnictví s online rezervací",
    tryIt: ["Výběr služby a kadeřnice", "Volné termíny v kalendáři", "Ceník podle délky vlasů"],
    accent: "tomato",
  },
  {
    slug: "ubytovani",
    business: "Chalupa Pod Smrkem",
    kind: "Web penzionu s kalendářem obsazenosti",
    tryIt: ["Pokoje s vybavením", "Kalendář volných termínů", "Výpočet ceny pobytu"],
    accent: "butter",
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
