import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";
import { ToolShelf } from "./ToolShelf";
import { IndexLink, Tag, TicksButton, Tile, type KitIcon } from "./brand";
import { useLang } from "@/lib/i18n";
import { enPricing, usd } from "@/data/pricing.en";
import { tools, type ToolId } from "@/data/tools";
import type { Accent } from "@/data/site";

interface Offer {
  title: string;
  description: string;
  features: string[];
  price: string;
  popular: boolean;
  link: string;
  page: string;
  accent: Accent;
  icon: KitIcon;
}

// Most-chosen first. Prices are the site's existing starting prices.
const services: Offer[] = [
  {
    title: "Web a webová aplikace",
    description: "Responzivní weby a webové aplikace na míru",
    features: ["Responzivní design", "React a TypeScript", "Správa obsahu (CMS)", "SEO optimalizace", "Rychlé načítání", "Podpora a údržba"],
    price: "od 8 000 Kč",
    popular: true,
    link: "/poptavka?typ=web",
    page: "/sluzby/weby",
    accent: "tomato",
    icon: "code",
  },
  {
    title: "Mobilní aplikace",
    description: "Nativní a multiplatformní mobilní aplikace",
    features: ["iOS a Android", "Nativní výkon", "Offline režim", "Push notifikace", "Integrace API", "Publikování v App Store"],
    price: "od 25 000 Kč",
    popular: false,
    link: "/poptavka?typ=app",
    page: "/sluzby/mobilni-aplikace",
    accent: "cobalt",
    icon: "globe",
  },
  {
    title: "Individuální projekt",
    description: "Automatizace, interní systémy a nástroje podle toho, jak pracujete",
    features: ["Analýza potřeb", "Návrh na míru", "Automatizace a napojení", "Dlouhodobá spolupráce", "Technická podpora", "Rozšiřování funkcí"],
    price: "Cena na míru",
    popular: false,
    link: "/poptavka?typ=system",
    page: "/sluzby/interni-systemy",
    accent: "pool",
    icon: "cursor",
  },
];

// The English list: prices in USD (src/data/pricing.en.ts). There are no English service
// pages or price wizard yet, so both actions lead to the contact form with the topic filled in.
const servicesEn: Offer[] = [
  {
    title: "Website or web app",
    description: "Custom, responsive websites and web apps",
    features: ["Mobile-first design", "React and TypeScript", "Content management (CMS)", "SEO basics", "Fast loading", "Support and maintenance"],
    price: `from ${usd(enPricing.website)}`,
    popular: true,
    link: "/en/contact?topic=website",
    page: "/en/contact?topic=website",
    accent: "tomato",
    icon: "code",
  },
  {
    title: "Mobile app",
    description: "Native and cross-platform mobile apps",
    features: ["iOS and Android", "Native performance", "Offline mode", "Push notifications", "API integration", "App Store publishing"],
    price: `from ${usd(enPricing.mobileApp)}`,
    popular: false,
    link: "/en/contact?topic=app",
    page: "/en/contact?topic=app",
    accent: "cobalt",
    icon: "globe",
  },
  {
    title: "Custom project",
    description: "Automations, internal tools and systems built around how you work",
    features: ["Needs analysis", "Custom design", "Automation and integrations", "Long-term partnership", "Technical support", "New features over time"],
    price: enPricing.custom ? `from ${usd(enPricing.custom)}` : "Custom quote",
    popular: false,
    link: "/en/contact?topic=custom",
    page: "/en/contact?topic=custom",
    accent: "pool",
    icon: "cursor",
  },
];

/** A ruled price list: one row per offer, its service colour as a tile, price in mono. */
export function ServiceCards() {
  const en = useLang() === "en";
  return (
    <ul className="border-t border-border">
      {(en ? servicesEn : services).map((service) => (
        <li
          key={service.title}
          className="grid grid-cols-1 gap-6 border-b border-border py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.3fr)_auto] lg:gap-12"
        >
          <div>
            <div className="flex items-start gap-4">
              <Tile accent={service.accent} icon={service.icon} size={36} className="mt-0.5" />
              <div className="min-w-0">
                <h3 className="t-h3 text-foreground">
                  <Link to={service.page} className="underline-offset-[6px] decoration-1 hover:underline">{service.title}</Link>
                </h3>
                <p className="mt-2 text-muted-foreground">{service.description}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:pl-[52px]">
              <p className="font-mono text-xl tabular-nums text-foreground sm:text-2xl">{service.price}</p>
              {service.popular && <Tag accent="tomato">{en ? "Most popular" : "Nejčastější volba"}</Tag>}
            </div>
          </div>

          <ul
            className="grid grid-cols-1 content-start gap-x-8 gap-y-3 sm:grid-cols-2 lg:pt-2"
            aria-label={`${en ? "What’s included" : "Co obsahuje"}: ${service.title}`}
          >
            {service.features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-[0.9375rem] text-foreground">
                <span className="h-2 w-2 shrink-0" style={{ background: `var(--${service.accent})` }} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
            <TicksButton to={service.link}>{en ? "Get a quote" : "Spočítat cenu"}</TicksButton>
            {!en && (
              <IndexLink to={service.page} className="justify-center text-[0.9375rem] text-muted-foreground">
                Postup, ceny a otázky
              </IndexLink>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Service colour per tool, so the row reads like the rest of the system. */
const toolAccent: Partial<Record<ToolId, Accent>> = { ukazky: "tomato", audit: "pool", kalkulacka: "apricot", pece: "butter" };
const toolIcon: Partial<Record<ToolId, KitIcon>> = { ukazky: "cursor", audit: "asterisk", kalkulacka: "arrow", pece: "sparkle" };

const toolsEn: { id: ToolId; title: string; text: string; tag: string }[] = [
  { id: "ukazky", title: "Clickable website demos", text: "Websites for nine kinds of business. Try them the way a customer would.", tag: "9 industries" },
  { id: "audit", title: "Free website audit", text: "Mobile speed, how it looks on a phone and SEO, in about half a minute.", tag: "Free" },
  { id: "kalkulacka", title: "What your old website costs you", text: "An estimate of the leads and sales an outdated website loses you.", tag: "Free" },
  { id: "pece", title: "Website care", text: "Hosting, backups, updates and small changes for a monthly fee.", tag: "Monthly" },
];

/** Everything around the price list: demos, the free tools and website care. */
export function ServiceExtras({ className = "mt-16 lg:mt-24" }: { className?: string }) {
  if (useLang() === "en") {
    return (
      <div className={className}>
        <h3 className="t-h3 text-foreground">Try before you write to us</h3>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Demos, free tools and care for the website you already have. The tools are in Czech for now; they work on any
          website. Changes to an existing site, fixes and maintenance: {usd(enPricing.hourly)} an hour. Bigger projects
          always get a fixed quote first.
        </p>
        <ul className="mt-8 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {toolsEn.map((tool) => (
            <li key={tool.id} className="border-b border-r border-border bg-card">
              <Link to={tools[tool.id].to} className="group flex h-full flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <Tile accent={toolAccent[tool.id]!} icon={toolIcon[tool.id]} size={28} />
                  <span className="label">{tool.tag}</span>
                </div>
                <span className="mt-6 font-sans text-lg font-semibold text-foreground underline-offset-4 group-hover:underline" >{tool.title}</span>
                <span className="mt-2 text-[0.9375rem] leading-[1.5] text-muted-foreground" >{tool.text}</span>
                <span className="label mt-auto pt-6">In Czech ↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className={className}>
      <h3 className="t-h3 text-foreground">Vyzkoušejte si to dřív, než nám napíšete</h3>
      <p className="mt-3 max-w-xl text-muted-foreground">Klikací ukázky, nástroje zdarma a péče o web, který už máte.</p>
      <ToolShelf className="mt-8" label="Ukázky, nástroje a péče o web" items={["ukazky", "audit", "kalkulacka", "pece"]} />
    </div>
  );
}

export function Services() {
  const en = useLang() === "en";
  return (
    <section id="services" className="border-t border-border py-16 sm:py-[104px] lg:py-[136px]">
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <SectionHeader
            n="01"
            label={en ? "Services and pricing" : "Služby a ceny"}
            title={en ? "What we can build for you" : "Co pro vás postavíme"}
            description={
              en
                ? "Starting prices in US dollars, to give you an idea. You get an exact fixed quote after a short call."
                : "Orientační ceny pro představu. Přesnou cenu vám pošleme po krátké konzultaci, dřív než začneme pracovat."
            }
          />
          <div className="mb-8 lg:mb-16">
            <Scene3D variant="services" start="top 90%" end="top 25%" className="h-52 sm:h-72 lg:h-80" />
          </div>
        </div>
        <ServiceCards />
        <ServiceExtras />
      </div>
    </section>
  );
}
