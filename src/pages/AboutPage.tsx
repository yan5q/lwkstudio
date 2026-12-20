import { useRef } from "react";
import { usePageReveal } from "@/hooks/usePageReveal";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Process } from "@/components/Process";
import { SectionHeader } from "@/components/SectionHeader";
import { FounderCard } from "@/components/home/FounderCard";
import { Blinds, Rebus, SplitButton, Tag, TicksButton } from "@/components/brand";
import { Logo } from "@/components/Logo";
import { company, people } from "@/data/site";
import { principles, studioWhy } from "@/data/home";
import { lp, useLang } from "@/lib/i18n";

const copy = {
  cs: {
    seoTitle: "O nás | Lowkey Studio",
    seoDescription:
      "Lowkey Studio založili Denis Řezníček a Ondřej Jansa, dva vývojáři z Prahy a jednatelé se stejným podílem. Weby, aplikace, design a automatizace pro malé firmy.",
    seoKeywords: "Lowkey Studio, lwk studio, Denis Řezníček, Ondřej Jansa, tvorba webů Praha, webové studio",
    eyebrow: "Studio",
    title: ["Dva vývojáři,", "jedna firma."],
    lead: "Lowkey Studio je malé studio z Prahy. Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy, a každý z nás si přitom dál vede svůj vlastní web.",
    whyLabel: "Proč studio",
    whyTitle: "Proč jsme se dali dohromady",
    foundersLabel: "Zakladatelé",
    foundersTitle: "Dva jednatelé, stejný hlas",
    foundersText: "Firmu vedeme spolu, rovným dílem. Napište nebo zavolejte tomu, kdo je vám oborem blíž, nebo na společný e-mail.",
    principlesLabel: "Na čem stavíme",
    principlesTitle: "Jak pracujeme",
    placeLabel: "Kde nás najdete",
    placeTitle: company.city.cs,
    placeText:
      "Sídlíme v Praze. Schůzku domluvíme osobně nebo přes videohovor, s klienty mimo Prahu pracujeme na dálku: písemné shrnutí po každém kroku, hovor, kdykoli je potřeba.",
    studioEmail: "Společný e-mail",
    soon: "doplníme",
    cta: { primary: "Spočítat cenu", primaryTo: "/poptavka", secondary: "Ukázat práci" },
  },
  en: {
    seoTitle: "About us | Lowkey Studio",
    seoDescription:
      "Lowkey Studio was founded by Denis Řezníček and Ondřej Jansa, two developers in Prague and equal managing directors. Websites, apps, design and automation for small businesses.",
    seoKeywords: "Lowkey Studio, lwk studio, Denis Řezníček, Ondřej Jansa, web studio Prague, web developers",
    eyebrow: "Studio",
    title: ["Two developers,", "one company."],
    lead: "Lowkey Studio is a small studio in Prague. We design and build websites, apps and automations for small businesses, and each of us still runs his own website too.",
    whyLabel: "Why a studio",
    whyTitle: "Why we teamed up",
    foundersLabel: "Founders",
    foundersTitle: "Two directors, one voice",
    foundersText: "We run the company together, as equals. Write to or call whoever's field is closer to your project, or use the shared email.",
    principlesLabel: "What we build on",
    principlesTitle: "How we work",
    placeLabel: "Where we are",
    placeTitle: company.city.en,
    placeText:
      "We're based in Prague, six hours ahead of New York and nine ahead of Los Angeles. We talk in English, by email or video call, and your mornings overlap with our afternoons. Every project gets a fixed price in US dollars before any work starts, and you own all the code and accounts when we're done.",
    studioEmail: "Shared email",
    soon: "coming soon",
    cta: { primary: "Get in touch", primaryTo: "/en/contact", secondary: "See our work" },
  },
};

const container = "mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16";
const section = "border-t border-border py-16 sm:py-[104px] lg:py-[136px]";

/** Studio / O nás: why the studio exists, the two founders side by side, how we work, Prague. */
export function AboutPage() {
  const lang = useLang();
  const t = copy[lang];
  const root = useRef<HTMLElement>(null);
  usePageReveal(root);

  return (
    <>
      <Navbar />
      <SEO title={t.seoTitle} description={t.seoDescription} keywords={t.seoKeywords} rawTitle />
      <main ref={root} className="min-h-screen" role="main">
        {/* Intro */}
        <section className="relative overflow-hidden">
          <Blinds fade="left" className="absolute inset-y-0 right-0 hidden w-[42%] lg:block" />
          <div className={`${container} relative grid grid-cols-1 pt-32 pb-16 lg:grid-cols-12 lg:gap-6 lg:pt-44 lg:pb-[104px]`}>
            <div className="lg:col-span-8">
              <h1
                data-reveal-title
                className="t-h1 text-foreground"
                style={{ fontSize: "clamp(2.5rem, 5.6vw, 5.5rem)", lineHeight: 1 }}
              >
                {t.title[0]} <Rebus fill="tomato" icon="code" /> {t.title[1]}
              </h1>
              <p data-reveal className="mt-8 max-w-2xl text-lg leading-[1.5] text-foreground/80 sm:text-xl">
                {t.lead}
              </p>
            </div>
            <div data-reveal className="mt-12 hidden items-end justify-end text-charcoal lg:col-span-4 lg:mt-0 lg:flex">
              <Logo variant="lockupB" height={120} title="lwk studio" />
            </div>
          </div>
        </section>

        {/* Why */}
        <section className={section}>
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <div className="lg:col-span-5">
              <SectionHeader n="01" label={t.whyLabel} title={t.whyTitle} />
            </div>
            <div className="space-y-5 text-lg leading-[1.55] text-foreground/85 lg:col-span-6 lg:col-start-7 lg:pt-12">
              {studioWhy[lang].map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* Founders */}
        <section className={section} aria-labelledby="founders-heading">
          <div className={container}>
            <SectionHeader id="founders-heading" n="02" label={t.foundersLabel} title={t.foundersTitle} description={t.foundersText} />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {people.map((p) => (
                <li key={p.id}>
                  <FounderCard person={p} lang={lang} full />
                </li>
              ))}
            </ul>
            <div className="mt-6 flex min-h-14 flex-wrap items-center gap-x-6 gap-y-2 border border-border bg-card px-6 py-3">
              <span className="label">{t.studioEmail}</span>
              {company.emailIsPlaceholder ? (
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  {company.email}
                  <Tag accent="line">{t.soon}</Tag>
                </span>
              ) : (
                <a href={`mailto:${company.email}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {company.email}
                </a>
              )}
            </div>
          </div>
        </section>

        {/* How we work: the four steps, then the principles */}
        <Process n="03" />
        <section className="pb-16 sm:pb-[104px] lg:pb-[136px]" aria-labelledby="principles-heading">
          <div className={container}>
            <h2 id="principles-heading" className="t-h2 text-foreground">{t.principlesTitle}</h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {principles[lang].map((item) => (
                <li key={item.title} className="border-t border-border py-6">
                  <h3 className="font-sans text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 leading-[1.5] text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Prague + next step */}
        <section className="relative overflow-hidden border-t border-border">
          <div className={`${container} relative grid grid-cols-1 gap-10 py-16 sm:py-[104px] lg:grid-cols-12 lg:gap-6`}>
            <div className="lg:col-span-6">
              <SectionHeader n="04" label={t.placeLabel} title={t.placeTitle} />
              <p className="-mt-4 max-w-xl text-lg leading-[1.55] text-muted-foreground">{t.placeText}</p>
              <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                <SplitButton to={t.cta.primaryTo}>{t.cta.primary}</SplitButton>
                <TicksButton to={lp("/projects", lang)}>{t.cta.secondary}</TicksButton>
              </div>
            </div>
            <div className="relative min-h-56 overflow-hidden border border-border lg:col-span-5 lg:col-start-8">
              <Blinds bands={9} fade="none" className="absolute inset-0" />
              <span className="label absolute bottom-4 left-4 text-charcoal tabular">50.08° N · 14.42° E</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
