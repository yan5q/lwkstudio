import { ArrowUpRight } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { prefetch } from "@/lib/api";
import { SectionHeader } from "./SectionHeader";
import { ProjectGallery } from "./ProjectGallery";
import { imageOf, kindOf, kindAccent, type GalleryProject, type Project, type Work } from "@/lib/projects";
import { lp, useLang } from "@/lib/i18n";
import { localizeProject } from "@/data/caseStudies.en";
import { Blinds, IndexLink, Tag, TicksButton, iconProps } from "./brand";
import { MonogramTile } from "./Logo";
import { people, personById } from "@/data/site";
import type { Owner } from "@/lib/contract";
import { useWork } from "./projects/useWork";
import { ServerSlot } from "./ServerSlot";
import { OwnerBadge } from "./projects/OwnerBadge";

const copy = {
  cs: {
    detail: "Detail projektu",
    preview: "náhled",
    tech: "Použité technologie",
    openSite: "Otevřít web projektu",
    eyebrow: "Práce",
    title: "Co jsme postavili",
    description: "Weby, aplikace a nástroje od Denise, od Ondřeje i ze studia společně. Každý pro konkrétního klienta a jeho provoz.",
    all: "Všechny projekty",
    count: (n: number) => (n === 1 ? "1 projekt" : n >= 2 && n <= 4 ? `${n} projekty` : `${n} projektů`),
    emptyTitle: "Projekty právě stěhujeme pod studio",
    emptyText: "Než je tu přidáme, najdete práci každého z nás na jeho vlastním webu.",
    offlineTitle: "Projekty se teď nepodařilo načíst",
    retry: "Zkusit znovu",
    by: "Autor",
  },
  en: {
    detail: "Project details",
    preview: "preview",
    tech: "Technologies used",
    openSite: "Open the website of",
    eyebrow: "Work",
    title: "What we've built",
    description: "Websites, apps and tools by Denis, by Ondřej and by the studio together. Each one for a real client and the way they work.",
    all: "All projects",
    count: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
    emptyTitle: "We're moving our projects under the studio",
    emptyText: "Until they're here, each of us shows his work on his own website.",
    offlineTitle: "Couldn't load the projects right now",
    retry: "Try again",
    by: "By",
  },
};

const HOME_LIMIT = 8;

/**
 * A project card (square, 1px line, accent tag for the kind of work). Used on the home page
 * when WebGL is missing, and on the projects page. `owner` is optional for older data.
 */
export function ProjectCard({ project: raw }: { project: Project & { owner?: Owner } }) {
  const lang = useLang();
  const t = copy[lang];
  const project = localizeProject(raw, lang);
  const href = lp(`/project/${project.id}`, lang); // toCard() passes the slug as id
  const displayImage = imageOf(project, 720);
  const hasWebsite = project.websiteUrl && project.websiteUrl !== "#";
  const accent = kindAccent[kindOf(project.category)];

  return (
    <article className="group flex flex-col border border-border bg-card">
      <Link
        to={href}
        onMouseEnter={() => prefetch(`/api/projects/${project.id}`)}
        className="block aspect-[16/10] overflow-hidden border-b border-border bg-muted"
        aria-label={`${t.detail}: ${project.title}`}
      >
        {displayImage ? (
          <img
            src={displayImage}
            alt={`${project.title}, ${t.preview}`}
            width={720}
            height={450}
            loading="lazy"
            decoding="async"
            className="photo-zoom h-full w-full object-cover object-top"
          />
        ) : (
          <div className="relative flex h-full w-full items-end overflow-hidden p-5">
            <Blinds bands={6} fade="left" className="absolute inset-0 opacity-80" />
            <span className="relative on-blinds font-display text-2xl font-semibold leading-tight">
              {project.title.split(" - ")[0]}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Tag accent={accent}>{project.category}</Tag>
          {raw.owner && raw.owner !== "studio" && (
            <span className="inline-flex items-center gap-1.5 text-sm">
              <MonogramTile size={18} tone={personById(raw.owner).accent} />
              {personById(raw.owner).name}
            </span>
          )}
        </div>
        <h3 className="mt-3 font-sans text-lg font-semibold leading-snug text-foreground">
          <Link to={href} className="underline-offset-4 hover:underline">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-[1.5]">
          {project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          {project.technologies.length > 0 && (
            <p className="label truncate" aria-label={t.tech}>
              {project.technologies.slice(0, 3).join(" · ")}
              {project.technologies.length > 3 && ` +${project.technologies.length - 3}`}
            </p>
          )}
          {hasWebsite && (
            <a
              href={project.websiteUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline"
              aria-label={`${t.openSite} ${project.title}`}
            >
              Web
              <ArrowUpRight size={14} {...iconProps} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="border border-border bg-card" aria-hidden="true">
      <div className="aspect-[16/10] border-b border-border bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-24 bg-muted" />
        <div className="h-5 w-3/4 bg-muted" />
        <div className="h-3 w-full bg-muted" />
        <div className="h-3 w-5/6 bg-muted" />
      </div>
    </div>
  );
}

/** Take turns between owners so both founders' work shows up on the home page. */
function interleave(list: Work[], limit: number) {
  const groups = new Map<Owner, Work[]>();
  list.forEach((w) => groups.set(w.owner, [...(groups.get(w.owner) ?? []), w]));
  const queues = [...groups.values()];
  const out: Work[] = [];
  while (out.length < limit && queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) out.push(next);
      if (out.length >= limit) break;
    }
  }
  return out;
}

const toGallery = (w: Work): GalleryProject => ({
  id: w.key,
  title: w.title,
  category: w.category,
  description: w.summary || w.description,
  image: w.image ? imageOf({ imageUrl: w.image, images: [] }, 1200) || null : null,
  websiteUrl: w.websiteUrl,
  technologies: w.technologies,
});

const toCard = (w: Work): Project & { owner: Owner } => ({
  id: w.key,
  title: w.title,
  category: w.category,
  description: w.summary || w.description,
  imageUrl: w.image,
  websiteUrl: w.websiteUrl,
  technologies: w.technologies,
  featured: w.featured,
  owner: w.owner,
});

/** Home teaser: both founders' work in the 3D gallery, who made what, and the way to /projects. */
export function Projects() {
  const lang = useLang();
  const t = copy[lang];
  const { work, state, retry } = useWork(lang);
  const shown = useMemo(() => interleave(work, HOME_LIMIT), [work]);

  const counts = useMemo(() => {
    const c = { denis: 0, ondrej: 0 } as Record<"denis" | "ondrej", number>;
    work.forEach((w) => {
      if (w.owner === "denis" || w.owner === "ondrej") c[w.owner]++;
      else {
        c.denis++;
        c.ondrej++;
      }
    });
    return c;
  }, [work]);

  const loading = state === "loading";
  const empty = state !== "loading" && shown.length === 0;

  return (
    <section
      id="projects"
      className="border-t border-border py-16 sm:py-[104px] lg:py-[136px]"
      aria-labelledby="projects-heading"
      aria-busy={loading}
    >
      <div className="mx-auto w-full max-w-(--page-max) px-(--gutter)">
        <SectionHeader
          id="projects-heading"
          n="02"
          label={t.eyebrow}
          title={t.title}
          description={t.description}
          action={!empty && !loading ? <IndexLink to={lp("/projects", lang)}>{t.all}</IndexLink> : undefined}
        />

        {!empty && (
          <ul className="mb-8 flex flex-wrap gap-x-8 gap-y-1 border-y border-border py-2" aria-label={t.by}>
            {people.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <OwnerBadge owner={p.id} link />
                <span className="label tabular">{loading ? "··" : t.count(counts[p.id])}</span>
              </li>
            ))}
          </ul>
        )}

        {loading ? (
          <ServerSlot name="projects">
            <div aria-hidden="true">
              <div className="flex h-60 items-center justify-center sm:h-[24rem] lg:h-[28rem]">
                <div className="relative aspect-[16/10] w-[78%] overflow-hidden border border-border bg-card sm:w-[52%] lg:w-[44%]">
                  <Blinds bands={8} fade="left" className="absolute inset-0 opacity-40" />
                </div>
              </div>
              <div className="mt-6 h-11" />
              <div className="mx-auto mt-8 h-48 max-w-2xl" />
            </div>
          </ServerSlot>
        ) : empty ? (
          <EmptyWork offline={state === "offline"} onRetry={retry} />
        ) : (
          <ProjectGallery
            projects={shown.map(toGallery)}
            fallback={
              <div className="grid grid-cols-1 gap-6 max-sm:[&>*:nth-child(n+4)]:hidden sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((w) => <ProjectCard key={w.id} project={toCard(w)} />)}
              </div>
            }
          />
        )}
      </div>
    </section>
  );
}

/** No projects (API down or nothing published yet): point to the founders' own sites instead. */
function EmptyWork({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  const lang = useLang();
  const t = copy[lang];
  return (
    <div className="grid grid-cols-1 border border-border bg-card lg:grid-cols-[1.1fr_1fr]" role={offline ? "status" : undefined}>
      <div className="relative min-h-48 overflow-hidden border-b border-border lg:min-h-0 lg:border-b-0 lg:border-r">
        <Blinds bands={9} fade="left" className="absolute inset-0" />
      </div>
      <div className="p-6 sm:p-10">
        <h3 className="t-h3 text-foreground">{offline ? t.offlineTitle : t.emptyTitle}</h3>
        <p className="mt-3 max-w-md leading-[1.5]">{t.emptyText}</p>
        <ul className="mt-6 border-t border-border">
          {people.map((p) => (
            <li key={p.id} className="border-b border-border">
              <a href={p.site.href} target="_blank" rel="noopener noreferrer" className="group flex min-h-14 items-center gap-3">
                <MonogramTile size={28} tone={p.accent} />
                <span className="font-medium text-foreground">{p.name}</span>
                <span className="label ml-auto hidden normal-case sm:inline">{p.site.label}</span>
                <ArrowUpRight size={16} {...iconProps} aria-hidden="true" className="text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>
        {offline && (
          <div className="mt-6">
            <TicksButton onClick={onRetry}>{t.retry}</TicksButton>
          </div>
        )}
      </div>
    </div>
  );
}
