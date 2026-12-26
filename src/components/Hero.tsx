import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { SEO } from "./SEO";
import { Blinds, Rebus, SplitButton, TicksButton } from "./brand";
import { Logo } from "./Logo";
import { isServerPage } from "@/lib/firstPage";
import { people } from "@/data/site";
import { enPricing, usd } from "@/data/pricing.en";
import { lp, useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, SplitText, CustomEase);

// One out-curve for every reveal (a long, soft landing) and one in-out for the slats.
CustomEase.create("lwk-out", "0.16, 1, 0.3, 1");
CustomEase.create("lwk-inout", "0.76, 0, 0.24, 1");

const copy = {
  cs: {
    region: "Úvod",
    // three fixed lines: rebus after line 1, rebus opening line 3
    title: ["Weby,", "které si lidi", "pamatují."],
    lead: "Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy. Cenu víte předem.",
    primary: { label: "Spočítat cenu", to: "/poptavka" },
    secondary: "Ukázat práci",
    founders: "Zakladatelé",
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
    founders: "Founders",
    seoTitle: "Lowkey Studio | Websites and Apps for Small Businesses",
    seoDescription:
      `A two-person studio in Prague that designs and builds websites, apps and automations for small businesses. Fixed price up front, websites from ${usd(enPricing.website)}.`,
  },
};

/**
 * The page's one orchestrated moment (manual 05.1), one timeline of about 2.2 s:
 *   0.00  the blinds open: each slat opens out from its centre line, top to bottom, the grain follows
 *   0.15  the headline lines rise out of their masks, settling from a slight tilt
 *   0.55  the rebus inserts are stamped into the line (colour wipes in, icon turns into place)
 *   0.50  the "lwk studio" lockup (manual 01.2) is uncovered from below, rising out of the light
 *   0.60  the lead rises line by line, the same move as the headline
 *   0.80  the primary action is built: bar draws out, words rise, tile opens, arrow flies in
 *   1.00  the secondary action: its corner ticks travel out from the middle, words rise
 * It waits for the webfonts so lines split on real metrics. With reduced motion nothing moves.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = copy[lang];

  useGSAP(
    () => {
      // from here on the timeline owns the start state (index.css holds it on the first page)
      document.documentElement.dataset.heroOn = "";
      // phones: already on screen as server HTML, index.css gives it a light entrance
      if (isServerPage(window.location.pathname) && window.matchMedia("(max-width: 1023px)").matches) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-hero-title]");
        const lead = q("[data-hero-lead]");
        const actions = q("[data-hero-actions]");
        const [bar, tile, arrow] = [".btn-split-label", ".btn-split-tile", ".btn-split-arrow"].map((c) => q(`[data-hero-actions] ${c}`));
        const ticks = q("[data-hero-actions] .btn-ticks");
        const words = q("[data-hero-actions] .btn-text");
        const lockups = q("[data-hero-lockup]");
        const lights = q(".hero-light");
        const slats = q(".hero-light .blinds-band");

        // hold the start state until the fonts are in
        gsap.set([title, lead, actions, lockups], { autoAlpha: 0 });
        gsap.set(slats, { scaleY: 0, transformOrigin: "50% 50%" });
        gsap.set(lights, { "--grain": 0 });

        let split: SplitText | undefined;
        let leadSplit: SplitText | undefined;
        let tl: gsap.core.Timeline | undefined;
        let live = true;
        document.fonts.ready.then(() => {
          if (!live) return;
          // the masks clip overhanging glyphs (y, j, háčky), so the split is undone at the end
          split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
          leadSplit = SplitText.create(lead, { type: "lines", mask: "lines", linesClass: "split-line" });
          gsap.set([title, lead, actions], { autoAlpha: 1 });
          // the buttons' own hover transitions would lag behind the timeline
          gsap.set([arrow, ticks], { transition: "none" });
          tl = gsap.timeline({
            defaults: { ease: "lwk-out" },
            onComplete: () => {
              split?.revert();
              leadSplit?.revert();
              // drop only what the timeline set: the slats keep their own inline layout from React
              gsap.set(slats, { clearProps: "transform" });
              gsap.set(lights, { clearProps: "--grain" });
              gsap.set([lockups, title, lead, actions, bar, tile, words], { clearProps: "transform,opacity,visibility,clipPath" });
              gsap.set(arrow, { clearProps: "transform,transition" });
              gsap.set(ticks, { clearProps: "opacity,visibility,transition,--tick,--inset" });
              gsap.set(q(".hero-title .rebus"), { clearProps: "clipPath" });
              gsap.set(q(".hero-title .rebus svg"), { clearProps: "transform" });
            },
          });
          tl.to(slats, { scaleY: 1, duration: 1.4, ease: "lwk-inout", stagger: 0.06 }, 0)
            .to(lights, { "--grain": 0.32, duration: 1.2, ease: "none" }, 0.2)
            .from(split.lines, { yPercent: 110, rotate: 2.5, transformOrigin: "0% 100%", duration: 1.2, stagger: 0.09 }, 0.15)
            .from(q(".hero-title .rebus"), { clipPath: "inset(0% 100% 0% 0%)", duration: 0.9, stagger: 0.22 }, 0.55)
            .from(q(".hero-title .rebus svg"), { rotate: -90, scale: 0.4, duration: 0.9 }, 0.6)
            .fromTo(lockups, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)", y: 48 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.4 }, 0.5)
            .from(leadSplit.lines, { yPercent: 120, duration: 1.1, stagger: 0.09 }, 0.6)
            .fromTo(bar, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0.8)
            .fromTo(tile, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8 }, 1.05)
            .from(arrow, { xPercent: -180, yPercent: 180, duration: 0.9 }, 1.15)
            .fromTo(ticks, { "--tick": "0px", "--inset": "22px" }, { "--tick": "10px", "--inset": "0px", duration: 1.1 }, 1)
            // clip and offset cancel out, so the words rise out of a fixed edge without a wrapper
            .fromTo(words, { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" }, { yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, stagger: 0.15 }, 0.95);
        });
        return () => {
          live = false;
          tl?.kill();
          split?.revert();
          leadSplit?.revert();
        };
      });
    },
    { scope: root },
  );

  const lockupFounders = (
    <div className="mt-4">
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
      <Blinds fade="left" className="hero-light absolute inset-y-0 right-0 hidden w-[75%] lg:block" />

      <div className="relative mx-auto grid w-full max-w-(--page-max) grid-cols-1 px-(--gutter) pt-32 pb-12 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-6 lg:pt-44 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-7">
          {/* keyed by language: undoing a split rewrites the markup, so a new text needs a new node */}
          <h1
            key={`title-${lang}`}
            data-hero-title
            className="hero-title t-h1 text-foreground"
            style={{ fontSize: "clamp(2.75rem, 6.4vw, 6.5rem)", lineHeight: 0.98 }}
          >
            <span className="block whitespace-nowrap">{t.title[0]} <Rebus fill="cobalt" icon="cursor" /></span>
            <span className="block whitespace-nowrap">{t.title[1]}</span>
            <span className="block whitespace-nowrap"><Rebus fill="tomato" shape="pill" /> {t.title[2]}</span>
          </h1>

          <p key={`lead-${lang}`} data-hero-lead className="mt-8 max-w-[34rem] text-lg leading-[1.5] text-foreground sm:text-xl">
            {t.lead}
          </p>

          <div data-hero-actions className="mt-10 flex flex-wrap items-center gap-3 sm:gap-5">
            <SplitButton to={t.primary.to}>{t.primary.label}</SplitButton>
            <TicksButton to={lp("/projects", lang)}>{t.secondary}</TicksButton>
          </div>
        </div>

        {/* Desktop: the overlap lockup sits on the light. */}
        <div className="relative hidden flex-col justify-end lg:col-span-5 lg:flex">
          <div data-hero-lockup className="on-blinds ml-auto">
            <Logo variant="lockupA" height={176} title="lwk studio" style={{ width: "min(508px, 35.3vw)", height: "auto", aspectRatio: "1559.81 / 539.99" }} />
            {lockupFounders}
          </div>
        </div>
      </div>

      {/* Phone and tablet: the light becomes a full-bleed band under the buttons. */}
      <div className="relative h-72 overflow-hidden sm:h-80 lg:hidden">
        <Blinds fade="none" className="hero-light absolute inset-0" />
        <div data-hero-lockup className="absolute bottom-6 left-(--gutter) on-blinds">
          <Logo variant="lockupA" height={104} title="lwk studio" />
          {lockupFounders}
        </div>
      </div>
    </section>
  );
}
