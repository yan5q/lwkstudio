import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowUpRight01Icon, FlowConnectionIcon, SmartPhone01Icon, SourceCodeIcon } from "@hugeicons/core-free-icons";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";
import { ToolShelf } from "./ToolShelf";
import { Tile, type KitIcon } from "./brand";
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
  icon: IconSvgElement;
  /** shipped work of this kind, by name, as on the service page (src/data/pages.ts) */
  projects?: string[];
}

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Most-chosen first. Prices are the site's existing starting prices.
const services: Offer[] = [
  {
    title: "Web a webová aplikace",
    description: "Prezentační web, web s katalogem nebo webová aplikace s přihlášením. Rychle se načte a na telefonu vypadá dobře.",
    features: ["React a TypeScript", "Správa obsahu, texty měníte sami", "Technické SEO a rychlé načítání", "Formuláře s upozorněním e-mailem"],
    price: "od 8 000 Kč",
    popular: true,
    link: "/poptavka?typ=web",
    page: "/sluzby/weby",
    accent: "tomato",
    icon: SourceCodeIcon,
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
  },
  {
    title: "Mobilní aplikace",
    description: "Pro vaše zákazníky nebo tým v terénu. Jeden kód pro iOS i Android a napojení na vaše data.",
    features: ["Jedna aplikace pro iOS i Android", "Offline režim tam, kde chybí signál", "Push notifikace", "Vydání v App Store a Google Play"],
    price: "od 25 000 Kč",
    popular: false,
    link: "/poptavka?typ=app",
    page: "/sluzby/mobilni-aplikace",
    accent: "cobalt",
    icon: SmartPhone01Icon,
  },
  {
    title: "Individuální projekt",
    description: "Docházka, plánování směn, evidence zakázek nebo fakturace. Aplikace pro váš postup místo tabulek a ručního přepisování.",
    features: ["Přihlášení a role pro různé uživatele", "Exporty do Excelu a CSV", "Automatizace faktur a opakované práce", "Napojení na systémy, které už máte"],
    price: "Cena na míru",
    popular: false,
    link: "/poptavka?typ=system",
    page: "/sluzby/interni-systemy",
    accent: "pool",
    icon: FlowConnectionIcon,
    projects: ["Šichtovnice", "Sládek", "JPN Faktury"],
  },
];

// The English list: prices in USD (src/data/pricing.en.ts). There are no English service
// pages or price wizard yet, so both actions lead to the contact form with the topic filled in.
const servicesEn: Offer[] = [
  {
    title: "Website or web app",
    description: "A company site, a catalogue or a web app with sign-in. It loads fast and works well on a phone.",
    features: ["React and TypeScript", "Content you edit yourself", "Technical SEO and fast loading", "Forms with email alerts"],
    price: `from ${usd(enPricing.website)}`,
    popular: true,
    link: "/en/contact?topic=website",
    page: "/en/contact?topic=website",
    accent: "tomato",
    icon: SourceCodeIcon,
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
  },
  {
    title: "Mobile app",
    description: "For your customers or your team out in the field. One codebase for iOS and Android, connected to your data.",
    features: ["One app for iOS and Android", "Offline mode where signal drops", "Push notifications", "Release on the App Store and Google Play"],
    price: `from ${usd(enPricing.mobileApp)}`,
    popular: false,
    link: "/en/contact?topic=app",
    page: "/en/contact?topic=app",
    accent: "cobalt",
    icon: SmartPhone01Icon,
  },
  {
    title: "Custom project",
    description: "Timesheets, shift planning, job tracking or invoicing. An app built around how you work, instead of spreadsheets and retyping.",
    features: ["Sign-in and roles for different users", "Exports to Excel and CSV", "Automated invoices and repeat work", "Connected to the tools you already use"],
    price: enPricing.custom ? `from ${usd(enPricing.custom)}` : "Custom quote",
    popular: false,
    link: "/en/contact?topic=custom",
    page: "/en/contact?topic=custom",
    accent: "pool",
    icon: FlowConnectionIcon,
    projects: ["Šichtovnice", "Sládek", "JPN Faktury"],
  },
];

/**
 * The offers as a deck of colour panes. On desktop each pane sticks under the nav, a little
 * lower than the one before, and the next slides over it; the covered pane settles back
 * (smaller, darker) so its top edge stays visible as a tab. Phones get a plain stack.
 */
export function ServiceCards() {
  const en = useLang() === "en";
  const list = en ? servicesEn : services;
  const deck = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const panes = gsap.utils.toArray<HTMLElement>(".svc-pane", deck.current);
        panes.slice(0, -1).forEach((pane, i) => {
          const next = panes[i + 1];
          gsap.timeline({
            // from the next pane entering the viewport to it parking at its sticky offset
            scrollTrigger: { trigger: next, start: "top bottom", end: () => `top ${parseFloat(getComputedStyle(next).top)}px`, scrub: true },
          })
            .to(pane.querySelector(".svc-pane-body"), { scale: 0.94, ease: "none" }, 0)
            .to(pane.querySelector(".svc-pane-shade"), { opacity: 0.28, ease: "none" }, 0);
        });
      });
    },
    { scope: deck },
  );

  return (
    <ol ref={deck} className="svc-deck">
      {list.map((service, i) => (
        <li
          key={service.title}
          className={`svc-pane svc-${service.accent}`}
          style={{ "--i": i } as React.CSSProperties}
        >
          <div className="svc-pane-body">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-8">
                <h3 className="svc-title">
                  <Link to={service.page} className="svc-title-link">{service.title}</Link>
                </h3>
                <p className="mt-4 max-w-[44ch] text-lg leading-[1.45] sm:text-xl">{service.description}</p>
                {service.projects && (
                  <p className="mt-6 text-[0.9375rem]">
                    <span className="opacity-75">{en ? "Built so far: " : "Postavili jsme: "}</span>
                    {service.projects.join(", ")}
                  </p>
                )}
              </div>
              <div className="order-first flex items-start lg:order-none lg:col-span-4 lg:justify-end">
                <span className="svc-icon" aria-hidden="true">
                  <HugeiconsIcon icon={service.icon} size="50%" strokeWidth={1.5} />
                </span>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-(--on)/25 pt-8 lg:mt-12 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-4">
                {/* figures in mono, a quote in words stays in the text face */}
                <p className={/\d/.test(service.price) ? "font-mono text-2xl tabular-nums sm:text-3xl" : "text-2xl font-medium sm:text-3xl"}>
                  {service.price}
                </p>
                {service.popular && <p className="svc-badge mt-3">{en ? "Most popular" : "Nejčastější volba"}</p>}
              </div>
              <div className="lg:col-span-5">
                <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-1" aria-label={`${en ? "What’s included" : "Co obsahuje"}: ${service.title}`}>
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-[0.9375rem] leading-6">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-(--on)" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:col-span-3 lg:flex-col lg:items-stretch lg:justify-end">
                <Link to={service.link} className="svc-cta">
                  {en ? "Get a quote" : "Spočítat cenu"}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
                {!en && (
                  <Link to={service.page} className="svc-more">Postup, ceny a otázky</Link>
                )}
              </div>
            </div>
            <span className="svc-pane-shade" aria-hidden="true" />
          </div>
        </li>
      ))}
    </ol>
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
      <div className="mx-auto w-full max-w-(--page-max) px-(--gutter)">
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
        <ServiceExtras className="mt-20 lg:mt-32" />
      </div>
    </section>
  );
}
