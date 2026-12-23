/**
 * The site's tools and side pages, as entry points that the pages themselves show
 * (as 3D cards, see ToolShelf). The footer only keeps a few key links, so every page
 * listed here must be reachable from at least one shelf or from the navbar.
 */
import { CARE_PATH, carePlans, formatMonthly, priceOf } from "./carePlan";

export type ToolId = "poptavka" | "rezervace" | "audit" | "kalkulacka" | "ukazky" | "klient" | "pece";

export interface Tool {
  id: ToolId;
  to: string;
  title: string;
  text: string;
  /** what it costs or covers, the last line of the cell */
  tag: string;
}

export const tools: Record<ToolId, Tool> = {
  poptavka: {
    id: "poptavka",
    to: "/poptavka",
    title: "Spočítat cenu",
    text: "Pět otázek a orientační cena hned, bez čekání na nabídku.",
    tag: "Za 2 minuty",
  },
  rezervace: {
    id: "rezervace",
    to: "/rezervace",
    title: "Rezervovat hovor",
    text: "Vyberte si čas na 15 minut a zavoláme vám.",
    tag: "Zdarma",
  },
  audit: {
    id: "audit",
    to: "/audit-webu",
    title: "Audit webu",
    text: "Rychlost na mobilu, zobrazení na telefonu a SEO za půl minuty.",
    tag: "Zdarma",
  },
  kalkulacka: {
    id: "kalkulacka",
    to: "/kalkulacka",
    title: "Kolik vás stojí starý web",
    text: "Odhad poptávek a tržeb, které vám zastaralý web bere.",
    tag: "Zdarma",
  },
  ukazky: {
    id: "ukazky",
    to: "/ukazky",
    title: "Klikací ukázky webů",
    text: "Weby pro devět oborů. Vyzkoušejte si je jako zákazník.",
    tag: "9 oborů",
  },
  klient: {
    id: "klient",
    to: "/klient",
    title: "Klientská zóna",
    text: "Stav projektu, faktury a soubory na jednom místě.",
    tag: "Pro klienty",
  },
  pece: {
    id: "pece",
    to: CARE_PATH,
    title: "Péče o web",
    text: "Hosting, zálohy, aktualizace a úpravy za měsíční paušál.",
    tag: `od ${formatMonthly(priceOf(carePlans[0]))} měsíčně`,
  },
};
