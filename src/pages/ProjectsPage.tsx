/**
 * /projects and /en/projects: both founders' work in one endless 3D scroll, narrowed by the
 * sentence filter (brand manual 04.3): „Ukaž [weby] od [celého studia]."
 */
import { useMemo, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Icon, TicksButton, container, kit } from "@/components/brand";
import { ProjectStream, type StreamProject } from "@/components/ProjectStream";
import { FilterChip, type ChipOption } from "@/components/projects/SentenceFilter";
import { WorkCard } from "@/components/projects/WorkCard";
import { ServerSlot } from "@/components/ServerSlot";
import { useWork } from "@/components/projects/useWork";
import { matches, sized, type WhatFilter, type WhoFilter, type Work } from "@/lib/projects";
import { useLang } from "@/lib/i18n";

const copy = {
  cs: {
    seoTitle: "Projekty",
    seoDesc:
      "Weby, aplikace a automatizace, které jsme postavili pro malé firmy: web realitního makléře, docházka pro pivovar, plánování směn kurýrů a další.",
    seoKw: "portfolio, projekty, tvorba webů, webové aplikace, automatizace, Lowkey Studio, reference",
    eyebrow: "Práce",
    title: "Weby, aplikace a automatizace, které už běží.",
    lead: "Každý projekt pro konkrétního klienta a jeho provoz. U každého vidíte, kdo z nás ho dělal. Scrollujte, projekty jdou dokola.",
    show: "Ukaž",
    by: "od",
    whatLabel: "Typ projektu",
    whoLabel: "Kdo ho dělal",
    what: { all: "všechno", web: "weby", app: "aplikace", automation: "automatizace", other: "ostatní" },
    whatList: { all: "Všechno", web: "Weby", app: "Aplikace", automation: "Automatizace", other: "Ostatní" },
    who: { all: "celého studia", denis: "Denise", ondrej: "Ondřeje" },
    whoList: { all: "Celé studio", denis: "Denis Řezníček", ondrej: "Ondřej Jansa" },
    count: (n: number) => `${n} ${n === 1 ? "projekt" : n >= 2 && n <= 4 ? "projekty" : "projektů"}`,
    loading: "Načítáme projekty…",
    offlineTitle: "Projekty se teď nenačetly.",
    offlineText: "Na naší straně něco chvíli nejede. Zkuste to za minutu znovu, nebo nám rovnou napište.",
    retry: "Zkusit znovu",
    noneTitle: "Tady zatím nic nemáme.",
    noneText: "Tahle kombinace je zatím prázdná. Zkuste jiný typ nebo celé studio.",
    reset: "Ukázat všechno",
    emptyTitle: "Zatím tu nic není.",
    emptyText: "Projekty sem přidáváme, jakmile je klient pustí ven. Brzy tu něco bude.",
  },
  en: {
    seoTitle: "Work",
    seoDesc:
      "Websites, apps and automations we've built for small businesses: a real estate agent's site, time tracking for a brewery, courier shift scheduling.",
    seoKw: "portfolio, web development projects, web apps, automation, Lowkey Studio, case studies",
    eyebrow: "Work",
    title: "Websites, apps and automations that are already running.",
    lead: "Each one built for a real client and the way they work. Every project shows which of us made it. Keep scrolling, the projects loop.",
    show: "Show",
    by: "by",
    whatLabel: "Project type",
    whoLabel: "Who made it",
    what: { all: "everything", web: "websites", app: "apps", automation: "automations", other: "other work" },
    whatList: { all: "Everything", web: "Websites", app: "Apps", automation: "Automations", other: "Other" },
    who: { all: "the whole studio", denis: "Denis", ondrej: "Ondřej" },
    whoList: { all: "The whole studio", denis: "Denis Řezníček", ondrej: "Ondřej Jansa" },
    count: (n: number) => `${n} ${n === 1 ? "project" : "projects"}`,
    loading: "Loading the projects…",
    offlineTitle: "The projects didn't load just now.",
    offlineText: "Something on our side is down for a moment. Try again in a minute, or just write to us.",
    retry: "Try again",
    noneTitle: "Nothing here yet.",
    noneText: "This combination is empty for now. Try another type or the whole studio.",
    reset: "Show everything",
    emptyTitle: "Nothing here yet.",
    emptyText: "We add projects as soon as the client lets them out. Something will be here soon.",
  },
};

const WHAT: WhatFilter[] = ["all", "web", "app", "automation", "other"];
const WHO: WhoFilter[] = ["all", "denis", "ondrej"];
const whatAccent = { all: "apricot", web: "tomato", app: "cobalt", automation: "pool", other: "bubblegum" } as const;
const whatIcon = { all: kit.asterisk, web: kit.code, app: kit.globe, automation: kit.cursor, other: kit.sparkle } as const;
const whoAccent = { all: "butter", denis: "tomato", ondrej: "cobalt" } as const;
const whoTile = { all: "lwk", denis: "DŘ", ondrej: "OJ" } as const;

function toStream(w: Work): StreamProject {
  return {
    id: w.id,
    key: w.key,
    title: w.title,
    kind: w.category || w.kind,
    summary: w.summary,
    image: sized(w.image, 1600),
    websiteUrl: w.websiteUrl,
    technologies: w.technologies,
    accent: w.accent,
    owner: w.owner,
  };
}

export function ProjectsPage() {
  const lang = useLang();
  const t = copy[lang];
  const { work, state, retry } = useWork(lang);
  const [params, setParams] = useSearchParams();

  const what = (WHAT as string[]).includes(params.get("typ") ?? "") ? (params.get("typ") as WhatFilter) : "all";
  const who = (WHO as string[]).includes(params.get("kdo") ?? "") ? (params.get("kdo") as WhoFilter) : "all";

  const set = (key: "typ" | "kdo", value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const shown = useMemo(() => work.filter((w) => matches(w, what, who)), [work, what, who]);

  // only offer kinds that exist; counts follow the other chip
  const whatOptions: ChipOption<WhatFilter>[] = WHAT.filter((k) => k === "all" || k === what || work.some((w) => w.kind === k)).map((k) => ({
    value: k,
    label: t.what[k],
    listLabel: t.whatList[k],
    accent: whatAccent[k],
    tile: <Icon as={whatIcon[k]} />,
    count: state === "ready" ? work.filter((w) => matches(w, k, who)).length : undefined,
  }));
  const whoOptions: ChipOption<WhoFilter>[] = WHO.map((k) => ({
    value: k,
    label: t.who[k],
    listLabel: t.whoList[k],
    accent: whoAccent[k],
    tile: whoTile[k],
    count: state === "ready" ? work.filter((w) => matches(w, what, k)).length : undefined,
  }));

  const streamKey = `${what}-${who}`;

  return (
    <>
      <Navbar />
      <SEO title={t.seoTitle} description={t.seoDesc} keywords={t.seoKw} />
      <main className="min-h-screen" role="main" aria-busy={state === "loading"}>
        <header className={`${container} pt-36 pb-10 lg:pt-44 lg:pb-14`}>
          <h1 className="t-h1 max-w-[16ch] text-foreground">{t.title}</h1>
          <p className="t-body t-body-lg mt-6 max-w-[56ch]">{t.lead}</p>

          {/* the sentence filter */}
          <div className="mt-10 flex flex-col gap-4 border border-line bg-card px-5 py-5 sm:px-8 sm:py-7 lg:mt-14 lg:flex-row lg:items-end lg:justify-between">
            <div role="group" aria-label={t.whatLabel + ", " + t.whoLabel} className="font-display text-[1.5rem] font-semibold leading-[1.6] tracking-[-0.025em] text-foreground sm:text-[2rem] lg:text-[2.5rem]">
              {t.show}{" "}
              <FilterChip value={what} options={whatOptions} onChange={(v) => set("typ", v)} label={t.whatLabel} /> {t.by}{" "}
              <FilterChip value={who} options={whoOptions} onChange={(v) => set("kdo", v)} label={t.whoLabel} />.
            </div>
            <p className="label tabular shrink-0 lg:pb-3" aria-live="polite">
              {state === "ready" ? t.count(shown.length) : state === "loading" ? t.loading : ""}
            </p>
          </div>
        </header>

        {state === "loading" ? (
          <ServerSlot name="projects" className={`${container} pb-24`}>
            <div className={`${container} pb-24`} aria-hidden="true">
              <div className="grid h-[60svh] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={`border border-line bg-card ${i ? "max-sm:hidden" : ""} ${i === 2 ? "max-lg:hidden" : ""}`}>
                    <div className="aspect-[16/10] border-b border-line bg-secondary" />
                  </div>
                ))}
              </div>
            </div>
          </ServerSlot>
        ) : state === "offline" ? (
          <Quiet title={t.offlineTitle} text={t.offlineText} action={<TicksButton onClick={retry}>{t.retry}</TicksButton>} />
        ) : work.length === 0 ? (
          <Quiet title={t.emptyTitle} text={t.emptyText} />
        ) : shown.length === 0 ? (
          <Quiet
            title={t.noneTitle}
            text={t.noneText}
            action={<TicksButton onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}>{t.reset}</TicksButton>}
          />
        ) : (
          <ProjectStream
            key={streamKey}
            projects={shown.map(toStream)}
            fallback={
              <>
                <div className={`${container} grid grid-cols-1 gap-6 pb-24 sm:grid-cols-2 lg:grid-cols-3`}>
                  {shown.map((w, i) => (
                    <WorkCard key={w.id} work={w} index={i} />
                  ))}
                </div>
                <Footer />
              </>
            }
          />
        )}
      </main>
      {state !== "ready" || work.length === 0 || shown.length === 0 ? <Footer /> : null}
    </>
  );
}

/** Calm full-width message: loading failed, nothing yet, or nothing for this filter. */
function Quiet({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className={`${container} pb-24 lg:pb-[104px]`}>
      <div className="border-t border-line pt-10">
        <p className="t-h3 text-foreground">{title}</p>
        <p className="mt-3 max-w-[52ch]">{text}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}
