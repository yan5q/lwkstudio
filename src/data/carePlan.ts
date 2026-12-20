/**
 * Monthly website care plan (/sluzby/pece-o-web).
 *
 * Plain data, read by the page and by the server (meta, structured data, sitemap).
 * Prices are a proposal and need the owner's confirmation before they go live.
 */
import type { Faq, Step } from "./pages";

export interface CarePlan {
  id: "zaklad" | "firma" | "rust";
  name: string;
  /** Regular monthly price in CZK, before CARE_DISCOUNT */
  price: number;
  forWho: string;
  /** Short line under the price: response time and edit hours */
  summary: string;
  includes: string[];
  popular?: boolean;
}

export const CARE_PATH = "/sluzby/pece-o-web";

/** Launch discount on every plan. Set to 0 to show regular prices only. */
export const CARE_DISCOUNT = 0.5;

/** What the customer pays now, after the discount. */
export const priceOf = (p: Pick<CarePlan, "price">) => Math.round(p.price * (1 - CARE_DISCOUNT));

export const carePlans: CarePlan[] = [
  {
    id: "zaklad",
    name: "Základ",
    price: 790,
    forWho: "Web, který se moc nemění a hlavně musí spolehlivě běžet.",
    summary: "Odpověď do 2 pracovních dnů",
    includes: [
      "Hosting a SSL certifikát",
      "Zálohy jednou týdně, 3 měsíce zpětně",
      "Aktualizace a bezpečnostní záplaty",
      "Hlídání dostupnosti, při výpadku jednáme hned",
      "Opravy chyb webu zdarma",
    ],
  },
  {
    id: "firma",
    name: "Firma",
    price: 1490,
    forWho: "Firma, která na webu průběžně mění ceny, akce a novinky.",
    summary: "1 hodina úprav měsíčně, odpověď do 1 pracovního dne",
    popular: true,
    includes: [
      "Vše ze Základu",
      "Denní zálohy",
      "1 hodina úprav měsíčně: texty, fotky, ceny, nové sekce",
      "Měsíční přehled návštěvnosti, rychlosti a poptávek",
      "Kontrola formulářů a e-mailů z webu",
    ],
  },
  {
    id: "rust",
    name: "Růst",
    price: 2990,
    forWho: "Web, který vám nosí zakázky a má dál růst.",
    summary: "3 hodiny úprav měsíčně, odpověď ještě ten den",
    includes: [
      "Vše z balíčku Firma",
      "3 hodiny úprav a menšího vývoje měsíčně",
      "Průběžné SEO: kontrola pozic a doporučení",
      "Úpravy podle dat, aby web přinášel víc poptávek",
      "Konzultace jednou za čtvrtletí",
    ],
  },
];

export const careProcess: Step[] = [
  { title: "Vyberete balíček", text: "Pošlete objednávku s adresou webu. Ozveme se do 24 hodin a domluvíme začátek." },
  { title: "Převezmeme web", text: "Zkontrolujeme, na čem web běží, nastavíme zálohy a hlídání dostupnosti. U webu od jiného dodavatele je kontrola zdarma." },
  { title: "Staráte se o byznys", text: "Úpravy posíláte e-mailem nebo telefonem. Každý měsíc dostanete fakturu a u vyšších balíčků i přehled." },
];

export const careFaq: Faq[] = [
  { q: "Musím se zavázat na rok?", a: "Ne. Péči platíte měsíc po měsíci a můžete ji kdykoli ukončit s výpovědí do konce následujícího měsíce. Přístupy i zálohy vám předáme." },
  { q: "Staráte se i o weby, které jste nedělali?", a: "Ano. Nejdřív web zdarma zkontrolujeme a řekneme vám, v jakém je stavu. Když je potřeba ho nejdřív opravit, dostanete cenu předem." },
  { q: "Co když hodiny na úpravy nevyčerpám?", a: "Nevyčerpané hodiny se do dalšího měsíce nepřevádějí. Když potřebujete víc, práci navíc účtujeme za zvýhodněnou hodinovou sazbu a vždy se předem domluvíme." },
  { q: "Je v ceně i doména?", a: "Doménu platíte zvlášť přímo registrátorovi, obvykle pár stovek korun ročně. Je vedená na vás, takže o ni nikdy nepřijdete. Hosting a SSL certifikát jsou v ceně." },
  { q: "Co když web spadne v noci nebo o víkendu?", a: "Dostupnost webu hlídá automatická kontrola každých pár minut. O výpadku se dozvíme hned a řešíme ho co nejdřív, i mimo pracovní dobu." },
];

const from = () => formatMonthly(priceOf(carePlans[0]));

export const careMeta = {
  h1: "Péče o web, ať se nemusíte starat",
  metaTitle: `Správa a údržba webu od ${from()} měsíčně`,
  description:
    `Měsíční péče o web od ${from()}${CARE_DISCOUNT ? `, teď se slevou ${Math.round(CARE_DISCOUNT * 100)} %` : ""}: hosting, zálohy, aktualizace, hlídání výpadků a úpravy obsahu. Bez závazku, i pro weby od jiných dodavatelů.`,
  intro:
    "Hosting, zálohy, aktualizace a drobné úpravy za pevnou měsíční cenu. Když je s webem něco potřeba, napíšete nám a my to vyřešíme. Klidně i u webu, který jsme nedělali.",
};

export function formatMonthly(n: number) {
  return `${n.toLocaleString("cs-CZ")} Kč`;
}
