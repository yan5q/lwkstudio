/**
 * /project/:id and /en/project/:id (id or slug). A case study in the brand's layout:
 * the story on the left, the build in 3D on the right, then numbered chapters.
 *
 * Content order: the API's caseStudy/summary (with `en` overrides on /en), then the static
 * case studies in src/data/caseStudies*.ts for older projects. Projects without either show
 * only what we know (summary, role, link, screenshots), nothing invented.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "./SEO";
import { CaseScene3D } from "./CaseScene3D";
import { Blinds, IndexLink, SplitButton, TicksButton, container, iconProps } from "./brand";
import { AccentTag } from "./projects/AccentTag";
import { OwnerBadge } from "./projects/OwnerBadge";
import { ownerName } from "./projects/owner";
import { useJson } from "./projects/useJson";
import { useWork } from "./projects/useWork";
import { toWork, type RawProject, type Work } from "@/lib/projects";
import { lp, useLang } from "@/lib/i18n";

const copy = {
  cs: {
    loading: "Načítáme projekt…",
    notFoundTitle: "Tenhle projekt tu nemáme.",
    notFoundText: "Možná se přejmenoval, nebo odkaz není celý. Všechny projekty najdete na jednom místě.",
    offlineTitle: "Projekt se teď nenačetl.",
    offlineText: "Na naší straně něco chvíli nejede. Zkuste to za minutu znovu.",
    retry: "Zkusit znovu",
    back: "Všechny projekty",
    client: "Klient",
    field: "Obor",
    year: "Rok",
    role: "Role",
    madeBy: "Kdo",
    caseStudy: "Případová studie",
    keywords: "případová studie, realizace, Lowkey Studio",
    openSite: "Otevřít web",
    similar: "Chci něco podobného",
    problem: "Výchozí situace",
    built: "Co vzniklo",
    how: "Jak to funguje",
    tech: "Technologie",
    result: "Výsledek",
    about: "O projektu",
    aboutNote: "Podrobnou případovou studii k tomuhle projektu teprve píšeme.",
    shots: "Ukázky",
    prevImg: "Předchozí obrázek",
    nextImg: "Další obrázek",
    img: "Obrázek",
    nextSteps: "Další kroky",
    nextProject: "Další projekt",
    askKicker: "Máte podobný problém?",
    ask: "Napište nám, ozveme se do 24 hodin.",
    quoteOpen: "„",
    quoteClose: "“",
  },
  en: {
    loading: "Loading the project…",
    notFoundTitle: "We don't have this project.",
    notFoundText: "It may have been renamed, or the link is cut short. All projects are in one place.",
    offlineTitle: "The project didn't load just now.",
    offlineText: "Something on our side is down for a moment. Try again in a minute.",
    retry: "Try again",
    back: "All projects",
    client: "Client",
    field: "Industry",
    year: "Year",
    role: "Role",
    madeBy: "Made by",
    caseStudy: "Case study",
    keywords: "case study, web development, Lowkey Studio",
    openSite: "Visit website",
    similar: "I want something like this",
    problem: "The challenge",
    built: "What we built",
    how: "How it works",
    tech: "Technologies",
    result: "Results",
    about: "About the project",
    aboutNote: "We're still writing the full case study for this one.",
    shots: "Screenshots",
    prevImg: "Previous image",
    nextImg: "Next image",
    img: "Image",
    nextSteps: "Next steps",
    nextProject: "Next project",
    askKicker: "Facing a similar problem?",
    ask: "Write to us, we'll reply within 24 hours.",
    quoteOpen: "“",
    quoteClose: "”",
  },
};


/** One numbered block of the case study: heading on the left, content on the right. */
function Chapter({ title, children }: { n?: string; title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-6 border-t border-line py-16 lg:grid-cols-12 lg:gap-6 lg:py-[104px]">
      <div className="lg:col-span-4">
        <h2 className="t-h3 text-foreground">{title}</h2>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

function TechList({ items, label }: { items: string[]; label: string }) {
  if (!items.length) return null;
  return (
    <ul className="mt-8 flex flex-wrap gap-2" aria-label={label}>
      {items.map((tech) => (
        <li key={tech} className="chip-tag border border-line bg-card text-foreground">
          {tech}
        </li>
      ))}
    </ul>
  );
}

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const lang = useLang();
  const t = copy[lang];
  const [attempt, setAttempt] = useState(0);
  const [shotState, setShotState] = useState<{ id: string; n: number }>({ id: "", n: 0 });
  const { work: all } = useWork(lang);
  const state = useJson<RawProject>(id ? `/api/projects/${encodeURIComponent(id)}` : null, attempt);
  const shot = shotState.id === id ? shotState.n : 0;
  const setShot = (n: number) => setShotState({ id: id ?? "", n });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (state.kind !== "ready") {
    const msg =
      state.kind === "loading"
        ? null
        : state.kind === "notFound"
          ? { title: t.notFoundTitle, text: t.notFoundText, action: <SplitButton to={lp("/projects", lang)}>{t.back}</SplitButton> }
          : { title: t.offlineTitle, text: t.offlineText, action: <TicksButton onClick={() => setAttempt((a) => a + 1)}>{t.retry}</TicksButton> };
    return (
      <>
        <Navbar />
        {state.kind === "notFound" && <SEO title={t.notFoundTitle} noindex />}
        <main className={`${container} min-h-[70svh] pt-36 pb-24 lg:pt-44`} role="main" aria-busy={state.kind === "loading"}>
          <IndexLink n="←" to={lp("/projects", lang)}>{t.back}</IndexLink>
          {msg ? (
            <div className="mt-10 max-w-[40rem] border-t border-line pt-10">
              <h1 className="t-h2 text-foreground">{msg.title}</h1>
              <p className="mt-4 text-muted-foreground">{msg.text}</p>
              <div className="mt-8">{msg.action}</div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12" aria-hidden="true">
              <div className="space-y-4 lg:col-span-5">
                <div className="h-6 w-28 bg-secondary" />
                <div className="h-14 w-4/5 bg-secondary" />
                <div className="h-24 w-full bg-secondary" />
              </div>
              <div className="h-72 border border-line bg-card sm:h-96 lg:col-span-7 lg:h-[30rem]" />
              <p className="sr-only">{t.loading}</p>
            </div>
          )}
        </main>
        <Footer />
      </>
    );
  }

  const w = toWork(state.data, lang);
  return <CaseStudy w={w} all={all} shot={shot} setShot={setShot} />;
}

function CaseStudy({ w, all, shot, setShot }: { w: Work; all: Work[]; shot: number; setShot: (n: number) => void }) {
  const lang = useLang();
  const t = copy[lang];
  const cs = w.caseStudy;
  const images = w.images;
  const idx = all.findIndex((p) => p.id === w.id);
  const next = idx >= 0 && all.length > 1 ? all[(idx + 1) % all.length] : null;

  const meta: { label: string; value: ReactNode }[] = [
    ...(w.client ? [{ label: t.client, value: w.client }] : []),
    ...(w.field ? [{ label: t.field, value: w.field }] : []),
    ...(w.year ? [{ label: t.year, value: <span className="tabular">{w.year}</span> }] : []),
    ...(w.role ? [{ label: t.role, value: w.role }] : []),
  ];

  let chapter = 0;
  const num = () => String(++chapter).padStart(2, "0");
  const jsonLd = [
    {
      "@type": "CreativeWork",
      name: w.title,
      description: w.summary,
      ...(w.image ? { image: w.image } : {}),
      ...(w.websiteUrl ? { url: w.websiteUrl } : {}),
      creator: { "@type": w.owner === "studio" ? "Organization" : "Person", name: ownerName(w.owner) },
    },
  ];

  return (
    <>
      <Navbar />
      <SEO
        title={`${w.name} – ${t.caseStudy}`}
        description={w.summary}
        keywords={`${w.name}, ${w.category}, ${w.technologies.join(", ")}, ${t.keywords}`}
        ogImage={w.image || undefined}
        ogType="article"
        jsonLd={jsonLd}
      />
      <main className="min-h-screen" role="main" style={{ ["--lead" as string]: `var(--${w.accent})` }}>
        <div className={`${container} pt-36 lg:pt-44`}>
          <IndexLink n="←" to={lp("/projects", lang)}>
            {t.back}
          </IndexLink>

          {/* Header: story on the left, the build in 3D on the right */}
          <header className="grid grid-cols-1 items-center gap-10 pt-8 pb-16 lg:grid-cols-12 lg:gap-6 lg:pb-[104px]">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <AccentTag accent={w.accent}>{w.category || w.kind}</AccentTag>
                {cs?.label && <AccentTag accent="line">{cs.label}</AccentTag>}
              </div>
              <h1 className="mt-5 font-display text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance text-foreground">
                {w.name}
              </h1>
              {w.title !== w.name && <p className="label mt-3">{w.title.slice(w.name.length).replace(/^\s*-\s*/, "")}</p>}
              <p className="t-body t-body-lg mt-6 max-w-[48ch] text-muted-foreground">{w.summary}</p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">
                <div className="col-span-2">
                  <dt className="label">{t.madeBy}</dt>
                  <dd className="mt-1">
                    <OwnerBadge owner={w.owner} link showSite />
                  </dd>
                </div>
                {meta.map((m) => (
                  <div key={m.label}>
                    <dt className="label">{m.label}</dt>
                    <dd className="mt-1 text-foreground">{m.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <SplitButton to={lp("/contact", lang)}>{t.similar}</SplitButton>
                {w.websiteUrl && <TicksButton href={w.websiteUrl}>{t.openSite}</TicksButton>}
              </div>
            </div>

            <div className="-mx-(--gutter) sm:mx-0 lg:col-span-7">
              <CaseScene3D image={w.image} extra={cs?.extra} accent={w.accent} />
            </div>
          </header>

          {cs ? (
            <>
              {cs.problem.length > 0 && (
                <Chapter n={num()} title={t.problem}>
                  <div className="max-w-[62ch] space-y-5 text-lg leading-[1.6] text-muted-foreground lg:text-xl">
                    {cs.problem.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </Chapter>
              )}

              {cs.built.length > 0 && (
                <Chapter n={num()} title={t.built}>
                  <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2">
                    {cs.built.map((b, i) => (
                      <li key={b.title} className={`border-b border-line py-6 sm:pr-8 ${i % 2 ? "sm:border-l sm:pl-8" : ""}`}>
                        <p className="label label-num tabular">{String(i + 1).padStart(2, "0")}</p>
                        <h3 className="mt-2 font-sans text-xl font-bold tracking-normal text-foreground">{b.title}</h3>
                        <p className="mt-2 text-muted-foreground">{b.text}</p>
                      </li>
                    ))}
                  </ul>
                </Chapter>
              )}

              {cs.how && (
                <Chapter n={num()} title={t.how}>
                  <p className="max-w-[62ch] text-lg leading-[1.6] text-muted-foreground lg:text-xl">{cs.how}</p>
                  <TechList items={w.technologies} label={t.tech} />
                </Chapter>
              )}

              {cs.results.length > 0 && (
                <Chapter n={num()} title={t.result}>
                  <dl className={`grid grid-cols-1 gap-px border border-line bg-line ${cs.results.length % 3 === 0 ? "sm:grid-cols-3" : cs.results.length > 1 ? "sm:grid-cols-2" : ""}`}>
                    {cs.results.map((r) => (
                      <div key={r.label} className="flex flex-col bg-background p-6">
                        <dt className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-foreground tabular sm:text-[2.5rem]">
                          {r.value}
                        </dt>
                        <dd className="mt-4 text-muted-foreground">{r.label}</dd>
                      </div>
                    ))}
                  </dl>
                  {cs.note && <p className="mt-8 max-w-[62ch] border-l-2 border-lead pl-5 text-muted-foreground">{cs.note}</p>}
                </Chapter>
              )}

              {cs.quote && (
                <section className="border-t border-line py-16 lg:py-[104px]">
                  <figure className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <figcaption className="order-last lg:order-first lg:col-span-4">
                      <p className="font-medium text-foreground">{cs.quote.name}</p>
                      <p className="label mt-1">{cs.quote.role}</p>
                    </figcaption>
                    <blockquote className="lg:col-span-8">
                      <p className="max-w-[40ch] text-2xl font-medium leading-[1.35] text-foreground sm:text-[1.75rem]">
                        <span className="text-accent-text">{t.quoteOpen}</span>
                        {cs.quote.text}
                        <span className="text-accent-text">{t.quoteClose}</span>
                      </p>
                    </blockquote>
                  </figure>
                </section>
              )}
            </>
          ) : (
            <Chapter n={num()} title={t.about}>
              <div className="max-w-[62ch] space-y-5 text-lg leading-[1.6] text-muted-foreground lg:text-xl">
                {w.description && w.description !== w.summary ? <p>{w.description}</p> : <p>{w.summary}</p>}
              </div>
              <TechList items={w.technologies} label={t.tech} />
              <p className="label mt-8">{t.aboutNote}</p>
            </Chapter>
          )}

          {/* Screenshots, flat and full size */}
          {images.length > 0 && (
            <section className="border-t border-line py-16 lg:py-[104px]" aria-label={t.shots}>
              <div className="relative mt-6 aspect-[16/10] overflow-hidden border border-line bg-secondary">
                <img
                  src={images[Math.min(shot, images.length - 1)].url}
                  alt={images[Math.min(shot, images.length - 1)].alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
                {images.length > 1 && (
                  <>
                    <ShotButton side="left" label={t.prevImg} onClick={() => setShot((shot - 1 + images.length) % images.length)} />
                    <ShotButton side="right" label={t.nextImg} onClick={() => setShot((shot + 1) % images.length)} />
                    <p className="label tabular absolute bottom-4 right-4 bg-card px-2 py-1 text-foreground">
                      {shot + 1} / {images.length}
                    </p>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setShot(i)}
                      className={`h-16 w-24 flex-shrink-0 overflow-hidden border transition-opacity duration-150 ${
                        i === shot ? "border-foreground" : "border-line opacity-60 hover:opacity-100"
                      }`}
                      aria-label={`${t.img} ${i + 1}`}
                      aria-current={i === shot}
                    >
                      <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Next project and the ask */}
          <nav className="grid grid-cols-1 gap-6 border-t border-line py-16 md:grid-cols-2 lg:py-[104px]" aria-label={t.nextSteps}>
            {next ? (
              <Link
                to={lp(`/project/${next.key}`, lang)}
                className="group flex min-h-44 flex-col justify-between border border-line bg-card p-6 transition-colors duration-150 hover:bg-secondary"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="label">{t.nextProject}</span>
                  <AccentTag accent={next.accent}>{next.category || next.kind}</AccentTag>
                </span>
                <span className="mt-8 flex items-end justify-between gap-4">
                  <span className="t-h3 text-foreground">{next.name}</span>
                  <ArrowRight size={22} {...iconProps} className="shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <Link
                to={lp("/projects", lang)}
                className="group flex min-h-44 flex-col justify-between border border-line bg-card p-6 transition-colors duration-150 hover:bg-secondary"
              >
                <span className="label">{t.back}</span>
                <span className="mt-8 flex items-end justify-between gap-4">
                  <span className="t-h3 text-foreground">{t.back}</span>
                  <ArrowRight size={22} {...iconProps} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                </span>
              </Link>
            )}
            <Link
              to={lp("/contact", lang)}
              className="group relative flex min-h-44 flex-col justify-between overflow-hidden bg-foreground p-6 text-background"
            >
              <Blinds bands={8} fade="left" className="pointer-events-none absolute inset-y-0 right-0 w-2/3 opacity-90" />
              <span className="label relative text-background/70">{t.askKicker}</span>
              <span className="relative mt-8 flex items-end justify-between gap-4">
                <span className="max-w-[18ch] text-xl font-medium">{t.ask}</span>
                <ArrowRight size={22} {...iconProps} className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ShotButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const I = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-line bg-card text-foreground transition-[background-color,transform] duration-150 active:scale-[0.97] hover:bg-secondary ${
        side === "left" ? "left-4" : "right-4"
      }`}
    >
      <I size={18} {...iconProps} aria-hidden="true" />
    </button>
  );
}
