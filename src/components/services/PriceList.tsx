/**
 * The studio's price list for /services and /en/services: one ruled row per offer, each in its
 * service colour (web Tomato, apps Cobalt, individual projects Pool, care Butter).
 * Prices are the site's existing starting prices (CZK) and pricing.en.ts (USD).
 */
import { Link } from "react-router-dom";
import { IndexLink, Tag, Tile, TicksButton } from "@/components/brand";
import { CARE_PATH, carePlans, formatMonthly, priceOf } from "@/data/carePlan";
import { enPricing, usd } from "@/data/pricing.en";
import type { Accent } from "@/data/site";

interface Offer {
  accent: Accent;
  title: string;
  description: string;
  features: string[];
  price: string;
  priceNote?: string;
  popular?: boolean;
  /** primary action of the row */
  action: { to: string; label: string };
  /** detail page */
  page?: { to: string; label: string };
}

const bullet: Record<Accent, string> = {
  tomato: "bg-tomato",
  apricot: "bg-apricot",
  bubblegum: "bg-bubblegum",
  butter: "bg-butter",
  pool: "bg-pool",
  cobalt: "bg-cobalt",
};

const offersCs: Offer[] = [
  {
    accent: "tomato",
    title: "Web a webová aplikace",
    description: "Prezentační web, katalog, e-shop nebo aplikace s přihlášením. Rychlá na telefonu a připravená na Google.",
    features: ["Responzivní design", "React a TypeScript", "Správa obsahu (CMS)", "SEO optimalizace", "Rychlé načítání", "Podpora a údržba"],
    price: "od 8 000 Kč",
    priceNote: "jednoduchý prezentační web",
    popular: true,
    action: { to: "/poptavka?typ=web", label: "Spočítat cenu" },
    page: { to: "/sluzby/weby", label: "Postup, ceny a otázky" },
  },
  {
    accent: "cobalt",
    title: "Mobilní aplikace",
    description: "Nativní a multiplatformní aplikace pro iOS i Android, pro zákazníky nebo pro váš tým v terénu.",
    features: ["iOS a Android", "Nativní výkon", "Offline režim", "Push notifikace", "Integrace API", "Publikování v App Store"],
    price: "od 25 000 Kč",
    priceNote: "menší aplikace s několika obrazovkami",
    action: { to: "/poptavka?typ=app", label: "Spočítat cenu" },
    page: { to: "/sluzby/mobilni-aplikace", label: "Postup, ceny a otázky" },
  },
  {
    accent: "pool",
    title: "Individuální projekt",
    description: "Interní systémy a automatizace podle toho, jak pracujete: docházka, směny, evidence, fakturace.",
    features: ["Analýza potřeb", "Návrh na míru", "Automatizace opakované práce", "Dlouhodobá spolupráce", "Technická podpora", "Rozšiřování funkcí"],
    price: "Cena na míru",
    priceNote: "pevná cena za první verzi po krátké analýze",
    action: { to: "/poptavka?typ=system", label: "Popsat projekt" },
    page: { to: "/sluzby/interni-systemy", label: "Postup, ceny a otázky" },
  },
  {
    accent: "butter",
    title: "Péče o web",
    description: "Hosting, zálohy, aktualizace a drobné úpravy za měsíční paušál. I pro weby od jiných dodavatelů.",
    features: ["Hosting a SSL", "Zálohy", "Aktualizace a záplaty", "Hlídání výpadků", "Úpravy obsahu", "Bez závazku"],
    price: `od ${formatMonthly(priceOf(carePlans[0]))}`,
    priceNote: "měsíčně",
    action: { to: CARE_PATH, label: "Vybrat balíček" },
  },
];

const offersEn: Offer[] = [
  {
    accent: "tomato",
    title: "Website",
    description: "Custom, responsive websites that load fast on a phone and are ready for Google.",
    features: ["Mobile-first design", "React and TypeScript", "Content management (CMS)", "SEO basics", "Fast loading", "Support and maintenance"],
    price: `from ${usd(enPricing.website)}`,
    priceNote: "a simple business website, done within a week",
    popular: true,
    action: { to: "/en/contact?topic=website", label: "Get a quote" },
  },
  {
    accent: "apricot",
    title: "Online store",
    description: "Sell products or services online and manage them yourself.",
    features: ["Product management", "Card payments", "Shipping options", "Order emails", "Mobile checkout", "Support and maintenance"],
    price: `from ${usd(enPricing.onlineStore)}`,
    priceNote: "up to 50 products",
    action: { to: "/en/contact?topic=eshop", label: "Get a quote" },
  },
  {
    accent: "cobalt",
    title: "Mobile app",
    description: "Native and cross-platform apps for iOS and Android, for your customers or your team on the road.",
    features: ["iOS and Android", "Native performance", "Offline mode", "Push notifications", "API integration", "App Store publishing"],
    price: `from ${usd(enPricing.mobileApp)}`,
    priceNote: "a small app with a few screens",
    action: { to: "/en/contact?topic=app", label: "Get a quote" },
  },
  {
    accent: "pool",
    title: "Custom project",
    description: "Web apps, internal tools and automations built around how you already work.",
    features: ["Needs analysis", "Custom design", "Automating repeat work", "Long-term partnership", "Technical support", "New features over time"],
    price: `from ${usd(enPricing.custom)}`,
    priceNote: "a fixed price for the first version",
    action: { to: "/en/contact?topic=custom", label: "Describe your project" },
  },
];

export function PriceList({ en = false }: { en?: boolean }) {
  const offers = en ? offersEn : offersCs;
  return (
    <ul className="border-b border-line">
      {offers.map((o) => (
        <li key={o.title} className="grid grid-cols-1 gap-8 border-t border-foreground py-10 lg:grid-cols-12 lg:gap-6 lg:py-14">
          <div className="lg:col-span-4">
            <div className="flex flex-wrap items-center gap-3">
              <Tile accent={o.accent} size={28} />
              {o.popular && <Tag accent="line">{en ? "Most popular" : "Nejčastější volba"}</Tag>}
            </div>
            <h3 className="t-h3 mt-5 text-foreground">
              {o.page ? (
                <Link to={o.page.to} className="underline-offset-[6px] hover:underline">{o.title}</Link>
              ) : (
                o.title
              )}
            </h3>
            <p className="mt-3 max-w-sm leading-[1.55]">{o.description}</p>
          </div>

          <ul className="grid grid-cols-1 content-start gap-x-6 gap-y-3 sm:grid-cols-2 lg:col-span-5 lg:pt-12" aria-label={`${en ? "What’s included" : "Co obsahuje"}: ${o.title}`}>
            {o.features.map((f) => (
              <li key={f} className="flex items-baseline gap-3 text-foreground">
                <span aria-hidden="true" className={`inline-block h-2 w-2 shrink-0 -translate-y-px ${bullet[o.accent]}`} />
                {f}
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-start gap-5 lg:col-span-3 lg:items-end lg:pt-10 lg:text-right">
            <div>
              <p className="font-mono text-2xl font-medium tracking-[-0.02em] tabular-nums text-foreground sm:text-[1.75rem]">{o.price}</p>
              {o.priceNote && <p className="label mt-2">{o.priceNote}</p>}
            </div>
            <TicksButton to={o.action.to}>
              <span className="sr-only">{o.title}: </span>
              {o.action.label}
            </TicksButton>
            {o.page && (
              <IndexLink to={o.page.to} className="text-[15px]">
                <span className="sr-only">{o.title}: </span>
                {o.page.label}
              </IndexLink>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
