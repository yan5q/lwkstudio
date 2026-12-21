import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { SEO } from "./SEO";
import { Blinds, Rebus, SplitButton, TicksButton } from "./brand";
import { Logo, MonogramTile } from "./Logo";
import { people } from "@/data/site";
import { lp, useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, SplitText);

const copy = {
  cs: {
    region: "Úvod",
    // the headline is split around the two rebus inserts
    title: ["Weby,", "které si lidi", "pamatují."],
    lead: "Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy. Cenu víte předem.",
    primary: { label: "Spočítat cenu", to: "/poptavka" },
    secondary: "Ukázat práci",
    founders: "Jednatelé",
    seoTitle: "Lowkey Studio | Weby a aplikace pro malé firmy, Praha",
    seoDescription:
      "Lowkey Studio z Prahy navrhuje a programuje weby, webové a mobilní aplikace a automatizace pro malé firmy. Cenu víte předem, weby od 8 000 Kč.",
  },
  en: {
    region: "Intro",
    title: ["Websites", "people", "remember."],
    lead: "We design and build websites, apps and automations for small businesses. You know the price up front.",
    primary: { label: "Get a quote", to: "/en/contact" },
    secondary: "See our work",
    founders: "Managing directors",
    seoTitle: "Lowkey Studio | Websites and apps for small businesses, Prague",
    seoDescription:
      "Lowkey Studio is a two-person studio in Prague that designs and builds websites, web and mobile apps and automations for small businesses. Fixed price up front, websites from $800.",
  },
};

/**
 * The page's one orchestrated moment (manual 05.1): the display line rises line by line,
 * warm light falls in through the blinds from the right, and the "lwk studio" overlap lockup
 * (manual 01.2: "the site hero") settles on it. Plays once; with reduced motion it is simply there.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = copy[lang];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-hero-title]", {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          // masks clip glyphs that overhang the tight line box (y, j, háčky), so the split
          // is undone as soon as the lines are in place
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 120, duration: 0.9, stagger: 0.12, ease: "expo.out", onComplete: () => self.revert() }),
        });
        gsap.from("[data-hero-fade]", { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.12, delay: 0.35, ease: "expo.out" });
        gsap.from("[data-hero-lockup]", { autoAlpha: 0, scale: 0.95, duration: 0.9, delay: 0.5, ease: "expo.out", transformOrigin: "0% 100%" });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  const lockupFounders = (
    <div className="mt-6 flex items-center gap-3 text-charcoal">
      <span className="flex -space-x-1">
        {people.map((p) => <MonogramTile key={p.id} size={28} tone={p.accent} />)}
      </span>
      <span className="text-[0.9375rem] font-medium">
        {people.map((p) => p.name).join(lang === "en" ? " & " : " a ")}
      </span>
      <span className="sr-only">, {t.founders}</span>
    </div>
  );

  return (
    <section ref={root} id="home" aria-label={t.region} className="relative overflow-hidden lg:min-h-[100svh]">
      <SEO title={t.seoTitle} description={t.seoDescription} rawTitle />

      {/* Light from the right, fading into Paper (desktop). */}
      <Blinds animate fade="left" className="absolute inset-y-0 right-0 hidden w-[60%] lg:block" />

      <div className="relative mx-auto grid w-full max-w-(--page-max) grid-cols-1 px-(--gutter) pt-32 pb-12 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-6 lg:pt-44 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-7">
          <h1
            data-hero-title
            className="t-h1 text-foreground"
            style={{ fontSize: "clamp(2.75rem, 6.4vw, 6.5rem)", lineHeight: 0.98 }}
          >
            {t.title[0]} <Rebus fill="cobalt" icon="cursor" /> {t.title[1]}{"\u00a0"}
            <Rebus fill="tomato" shape="pill" /> {t.title[2]}
          </h1>

          <p data-hero-fade className="mt-8 max-w-[34rem] text-lg leading-[1.5] text-foreground/80 sm:text-xl">
            {t.lead}
          </p>

          <div data-hero-fade className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <SplitButton to={t.primary.to}>{t.primary.label}</SplitButton>
            <TicksButton to={lp("/projects", lang)}>{t.secondary}</TicksButton>
          </div>
        </div>

        {/* Desktop: the overlap lockup sits on the light. */}
        <div className="relative hidden flex-col justify-end lg:col-span-5 lg:flex">
          <div data-hero-lockup className="ml-auto text-charcoal">
            <Logo variant="lockupA" height={176} title="lwk studio" />
            {lockupFounders}
          </div>
        </div>
      </div>

      {/* Phone and tablet: the light becomes a full-bleed band under the buttons. */}
      <div className="relative h-72 overflow-hidden sm:h-80 lg:hidden">
        <Blinds animate fade="none" className="absolute inset-0" />
        <div data-hero-lockup className="absolute bottom-6 left-6 text-charcoal sm:left-10">
          <Logo variant="lockupA" height={104} title="lwk studio" />
          {lockupFounders}
        </div>
      </div>
    </section>
  );
}
