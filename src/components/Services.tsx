import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowUpRight01Icon, FlowConnectionIcon, SmartPhone01Icon, SourceCodeIcon } from "@hugeicons/core-free-icons";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";
import { ToolShelf } from "./ToolShelf";
import { useLang } from "@/lib/i18n";
import { enPricing, usd } from "@/data/pricing.en";
import type { ToolId } from "@/data/tools";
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
}

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

// Most-chosen first. Written for owners of small businesses: what they get, no technology names.
// Prices are the site's existing starting prices.
const services: Offer[] = [
  {
    title: "Web",
    description: "Aby vás lidé našli, viděli, co děláte, a mohli se vám ozvat. Rychle se načte a na telefonu vypadá dobře.",
    features: ["Texty si změníte sami", "Připravený pro vyhledávání na Googlu", "Poptávky z webu vám chodí do e-mailu"],
    price: "od 8 000 Kč",
    popular: true,
    link: "/poptavka?typ=web",
    page: "/sluzby/weby",
    accent: "tomato",
    icon: SourceCodeIcon,
  },
  {
    title: "Mobilní aplikace",
    description: "Vlastní aplikace v telefonu pro vaše zákazníky nebo pro lidi, které máte v terénu.",
    features: ["Pro iPhone i Android", "Funguje i tam, kde není signál", "Vydáme ji v App Store i Google Play"],
    price: "od 25 000 Kč",
    popular: false,
    link: "/poptavka?typ=app",
    page: "/sluzby/mobilni-aplikace",
    accent: "cobalt",
    icon: SmartPhone01Icon,
  },
  {
    title: "Systém na míru",
    description: "Docházka, směny, zakázky nebo faktury na jednom místě. Místo tabulek a ručního přepisování.",
    features: ["Každý vidí jen to, co má", "Data si stáhnete do Excelu", "Propojíme ho s tím, co už používáte"],
    price: "Cena na míru",
    popular: false,
    link: "/poptavka?typ=system",
    page: "/sluzby/interni-systemy",
    accent: "pool",
    icon: FlowConnectionIcon,
  },
];

// The English list: prices in USD (src/data/pricing.en.ts). There are no English service
// pages or price wizard yet, so both actions lead to the contact form with the topic filled in.
const servicesEn: Offer[] = [
  {
    title: "Website",
    description: "So people can find you, see what you do and get in touch. It loads fast and works well on a phone.",
    features: ["You can change the text yourself", "Ready for Google search", "Enquiries land in your email"],
    price: `from ${usd(enPricing.website)}`,
    popular: true,
    link: "/en/contact?topic=website",
    page: "/en/contact?topic=website",
    accent: "tomato",
    icon: SourceCodeIcon,
  },
  {
    title: "Mobile app",
    description: "Your own phone app, for your customers or for your team out in the field.",
    features: ["For iPhone and Android", "Works where there is no signal", "Published on both app stores"],
    price: `from ${usd(enPricing.mobileApp)}`,
    popular: false,
    link: "/en/contact?topic=app",
    page: "/en/contact?topic=app",
    accent: "cobalt",
    icon: SmartPhone01Icon,
  },
  {
    title: "Custom system",
    description: "Timesheets, shifts, jobs or invoices in one place. No more spreadsheets and retyping.",
    features: ["Everyone sees only what they should", "Download your data to Excel", "Connected to the tools you already use"],
    price: enPricing.custom ? `from ${usd(enPricing.custom)}` : "Custom quote",
    popular: false,
    link: "/en/contact?topic=custom",
    page: "/en/contact?topic=custom",
    accent: "pool",
    icon: FlowConnectionIcon,
  },
];

/** Same condition as the stacking rules in index.css; everything else gets a plain stack. */
const DECK = "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

/** How much of a covered pane stays visible above the next one, in px (--step in index.css). */
const STEP = 20;

/**
 * The offers as a deck of equal colour panes. On desktop each pane slides over the last one with
 * the page's own scroll (position: sticky) and GSAP adds two things: covered panes step back a
 * little, by how deep they lie, and each pane's title, icon and points arrive once as it comes in.
 * Description, price and buttons are never hidden. The icon sits in the title line, like the
 * rebus inserts in the hero headline.
 */
export function ServiceCards() {
  const en = useLang() === "en";
  const list = en ? servicesEn : services;
  const deck = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DECK, () => {
        const panes = gsap.utils.toArray<HTMLElement>(".svc-pane", deck.current);
        const cleanups: (() => void)[] = [];
        const bodies = panes.map((pane) => pane.querySelector(".svc-pane-body"));

        // Read live positions, not cached ones: sticky moves the panes, so their own offsets lie.
        const stepBack = () => {
          const rects = panes.map((pane) => pane.getBoundingClientRect());
          // how far pane i has slid over the one before it, 0 to 1
          const covered = rects.map((rect, i) => (i ? gsap.utils.clamp(0, 1, (rects[i - 1].bottom - rect.top) / (rects[i - 1].height - STEP)) : 0));
          bodies.forEach((body, i) => {
            const depth = covered.slice(i + 1).reduce((sum, c) => sum + c, 0);
            gsap.set(body, { scale: 1 - depth * 0.035 });
          });
        };
        ScrollTrigger.create({ trigger: deck.current, start: "top bottom", end: "bottom top", onUpdate: stepBack, onRefresh: stepBack });

        panes.forEach((pane) => {
          const q = gsap.utils.selector(pane);
          const tl = gsap
            .timeline({ paused: true, defaults: { ease: "expo.out" } })
            // clip and offset cancel out: the title rises out of a fixed edge, accents and descenders stay whole
            .fromTo(q(".svc-title"), { yPercent: 110, clipPath: "inset(-20% 0% 110% 0%)" }, { yPercent: 0, clipPath: "inset(-20% 0% -20% 0%)", duration: 1.1, clearProps: "transform,clipPath" }, 0)
            .fromTo(q(".svc-icon"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, clearProps: "clipPath" }, 0.25)
            .from(q(".svc-icon svg > *"), { drawSVG: "0%", duration: 0.8, stagger: 0.1, ease: "power2.inOut" }, 0.4)
            .fromTo(q(".svc-point"), { yPercent: 110, clipPath: "inset(-20% 0% 110% 0%)" }, { yPercent: 0, clipPath: "inset(-20% 0% -20% 0%)", duration: 0.9, stagger: 0.08, clearProps: "transform,clipPath" }, 0.2);
          // watches the pane on screen, so it is right for sticky panes and after a jump down the page
          const seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            tl.play();
            seen.disconnect();
          }, { rootMargin: "0px 0px -25% 0px" });
          seen.observe(pane);
          cleanups.push(() => seen.disconnect());
        });
        return () => cleanups.splice(0).forEach((stop) => stop());
      });
    },
    { scope: deck, dependencies: [en], revertOnUpdate: true },
  );

  return (
    <ol ref={deck} className="svc-deck">
      {list.map((service, i) => (
        <li
          key={service.title}
          className={`svc-pane svc-${service.accent}`}
          style={{ "--i": i, "--below": list.length - 1 - i } as React.CSSProperties}
        >
          <div className="svc-pane-body">
            <h3 className="svc-title">
              <Link to={service.page} className="svc-title-link">{service.title}</Link>
              {/* the joiner keeps the icon on the line of the last word */}
              {"\u2060"}
              <span className="rebus svc-icon" aria-hidden="true">
                <HugeiconsIcon icon={service.icon} strokeWidth={2} />
              </span>
            </h3>

            <div className="svc-main">
              <div className="svc-offer">
                <p className="svc-lead">{service.description}</p>
                <div className="svc-buy">
                  <div>
                    <p className="svc-price">{service.price}</p>
                    {service.popular && <p className="mt-1 text-[0.9375rem]">{en ? "Most popular" : "Nejčastější volba"}</p>}
                  </div>
                  <Link to={service.link} className="svc-cta">
                    {en ? "Get a quote" : "Spočítat cenu"}
                    <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                  {!en && <Link to={service.page} className="svc-more" aria-label={`Jak to probíhá: ${service.title}`}>Jak to probíhá</Link>}
                </div>
              </div>

              <ul className="svc-points" aria-label={`${en ? "What you get" : "Co dostanete"}: ${service.title}`}>
                {service.features.map((feature) => (
                  <li key={feature} className="svc-point">{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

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
        <h3 className="t-h2 text-foreground">Try before you write to us</h3>
        <p className="mt-3 max-w-2xl">
          Demos, free tools and care for the website you already have. The tools are in Czech for now; they work on any
          website. Changes to an existing site, fixes and maintenance: {usd(enPricing.hourly)} an hour. Bigger projects
          always get a fixed quote first.
        </p>
        <ToolShelf className="mt-10" label="Demos, tools and website care" items={toolsEn} />
      </div>
    );
  }
  return (
    <div className={className}>
      <h3 className="t-h2 text-foreground">Vyzkoušejte si to dřív, než nám napíšete</h3>
      <p className="mt-3 max-w-xl">Klikací ukázky, nástroje zdarma a péče o web, který už máte.</p>
      <ToolShelf className="mt-10" label="Ukázky, nástroje a péče o web" items={["ukazky", "audit", "kalkulacka", "pece"]} />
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
