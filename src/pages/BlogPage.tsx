/**
 * The blog: a quiet, editorial list (/blog, /en/blog) and the post page (/blog/:slug).
 * Data: GET /api/blog?lang=… and GET /api/blog/:slug?lang=… (ApiBlogPost in contract.ts).
 * Post bodies are Markdown, rendered by our own safe renderer (no raw HTML).
 */
import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ServerSlot } from "@/components/ServerSlot";
import { SEO } from "@/components/SEO";
import { IndexLink, SplitButton, TicksButton, container } from "@/components/brand";
import { Markdown } from "@/components/blog/Markdown";
import { AccentTag } from "@/components/projects/AccentTag";
import { OwnerBadge } from "@/components/projects/OwnerBadge";
import { useJson } from "@/components/projects/useJson";
import { company, personById } from "@/data/site";
import type { ApiBlogPost, Lang } from "@/lib/contract";
import { lp, useLang } from "@/lib/i18n";
import { parseMarkdown, plainText, readingMinutes } from "@/lib/markdown";

const copy = {
  cs: {
    seoTitle: "Blog",
    seoDesc: "Poznámky z dílny Lowkey Studia: co jsme se naučili při stavbě webů, aplikací a automatizací pro malé firmy. Krátce, k věci a bez technické hantýrky.",
    eyebrow: "Blog",
    title: "Poznámky z dílny.",
    lead: "Co jsme se naučili při stavbě webů, aplikací a automatizací pro malé firmy. Krátce a k věci.",
    read: (n: number) => `${n} min čtení`,
    loading: "Načítáme články…",
    emptyTitle: "Zatím tu nic není.",
    emptyText: "První články právě píšeme. Mezitím se můžete podívat, co jsme postavili.",
    emptyLink: "Projekty",
    offlineTitle: "Články se teď nenačetly.",
    offlineText: "Na naší straně něco chvíli nejede. Zkuste to za minutu znovu.",
    retry: "Zkusit znovu",
    back: "Všechny články",
    notFoundTitle: "Tenhle článek tu nemáme.",
    notFoundText: "Možná se přejmenoval, nebo existuje jen v jiném jazyce. Ostatní články najdete v přehledu.",
    toc: "Obsah",
    writtenBy: "Napsal",
    ctaTitle: "Řešíte něco podobného?",
    ctaText: "Napište nám pár vět o tom, co potřebujete. Ozveme se s\u00a0návrhem a cenou předem.",
    cta: "Napsat nám",
    tags: "Štítky",
    posts: "Články",
  },
  en: {
    seoTitle: "Blog",
    seoDesc: "Notes from the Lowkey Studio workshop: what we've learned building websites, apps and automations for small businesses.",
    eyebrow: "Blog",
    title: "Notes from the workshop.",
    lead: "What we've learned building websites, apps and automations for small businesses. Short and to the point.",
    read: (n: number) => `${n} min read`,
    loading: "Loading the posts…",
    emptyTitle: "Nothing here yet.",
    emptyText: "We're writing the first posts right now. Meanwhile, have a look at what we've built.",
    emptyLink: "Work",
    offlineTitle: "The posts didn't load just now.",
    offlineText: "Something on our side is down for a moment. Try again in a minute.",
    retry: "Try again",
    back: "All posts",
    notFoundTitle: "We don't have this post.",
    notFoundText: "It may have been renamed, or it only exists in Czech. The other posts are in the list.",
    toc: "Contents",
    writtenBy: "Written by",
    ctaTitle: "Working on something similar?",
    ctaText: "Send us a few lines about what you need. We'll come back with a plan and a fixed price.",
    cta: "Write to us",
    tags: "Tags",
    posts: "Posts",
  },
};

const tagAccents = ["apricot", "bubblegum", "butter", "pool"] as const;
const tagAccent = (tag: string) => tagAccents[[...tag].reduce((s, c) => s + c.charCodeAt(0), 0) % tagAccents.length];

function formatDate(iso: string | null, lang: Lang) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "cs-CZ", lang === "en" ? { month: "short", day: "numeric", year: "numeric" } : { day: "numeric", month: "numeric", year: "numeric" }).format(d);
}

const minutesOf = (p: ApiBlogPost) => (p.readingMinutes > 0 ? p.readingMinutes : readingMinutes(p.body ?? ""));

function Quiet({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="border-t border-line pt-10">
      <p className="t-h3 text-foreground">{title}</p>
      <p className="mt-3 max-w-[52ch]">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

function Meta({ post, lang }: { post: ApiBlogPost; lang: Lang }) {
  const t = copy[lang];
  const date = formatDate(post.publishedAt ?? post.createdAt, lang);
  return (
    <p className="label tabular flex flex-wrap items-center gap-x-3 gap-y-1">
      {date && <time dateTime={post.publishedAt ?? post.createdAt}>{date}</time>}
      {date && <span aria-hidden="true">/</span>}
      <span>{t.read(minutesOf(post))}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ list */

export function BlogPage() {
  const lang = useLang();
  const t = copy[lang];
  const [attempt, setAttempt] = useState(0);
  const state = useJson<ApiBlogPost[]>(`/api/blog?lang=${lang}`, attempt);
  const posts =
    state.kind === "ready"
      ? [...state.data]
          .filter((p) => p.status !== "draft")
          .sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt))
      : [];

  return (
    <>
      <Navbar />
      <SEO title={t.seoTitle} description={t.seoDesc} />
      <main className={`${container} min-h-[70svh] pt-36 pb-24 lg:pt-44 lg:pb-[104px]`} role="main" aria-busy={state.kind === "loading"}>
        <header className="grid grid-cols-1 gap-6 pb-16 lg:grid-cols-12 lg:pb-[104px]">
          <div className="lg:col-span-8">
            <h1 className="t-h1 text-foreground">{t.title}</h1>
          </div>
          <p className="t-body t-body-lg max-w-[44ch] lg:col-span-4 lg:self-end">{t.lead}</p>
        </header>

        {state.kind === "loading" ? (
          <ServerSlot name="posts">
            <div aria-hidden="true" className="border-t border-line">
              {[0, 1, 2].map((i) => (
                <div key={i} className="grid grid-cols-1 gap-4 border-b border-line py-10 lg:grid-cols-12">
                  <div className="h-4 w-32 bg-secondary lg:col-span-3" />
                  <div className="space-y-3 lg:col-span-6">
                    <div className="h-7 w-3/4 bg-secondary" />
                    <div className="h-4 w-full bg-secondary" />
                  </div>
                </div>
              ))}
              <p className="sr-only">{t.loading}</p>
            </div>
          </ServerSlot>
        ) : state.kind === "offline" ? (
          <Quiet title={t.offlineTitle} text={t.offlineText}>
            <TicksButton onClick={() => setAttempt((a) => a + 1)}>{t.retry}</TicksButton>
          </Quiet>
        ) : posts.length === 0 ? (
          <Quiet title={t.emptyTitle} text={t.emptyText}>
            <IndexLink n={1} to={lp("/projects", lang)}>
              {t.emptyLink}
            </IndexLink>
          </Quiet>
        ) : (
          <ol className="border-t border-line" aria-label={t.posts}>
            {posts.map((post) => (
              <li key={post.id}>
                <article className="group relative grid grid-cols-1 gap-4 border-b border-line py-10 transition-colors duration-150 lg:grid-cols-12 lg:gap-6 lg:py-12 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card">
                  <div className="lg:col-span-3 lg:pl-2">
                    <Meta post={post} lang={lang} />
                  </div>
                  <div className="lg:col-span-6">
                    <h2 className="font-display text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[1.75rem]">
                      <Link
                        to={lp(`/blog/${post.slug}`, lang)}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ring"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    {post.excerpt && <p className="mt-3 max-w-[60ch] text-lg leading-[1.5]">{post.excerpt}</p>}
                    {post.tags.length > 0 && (
                      <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.tags}>
                        {post.tags.map((tag) => (
                          <li key={tag}>
                            <AccentTag accent={tagAccent(tag)}>{tag}</AccentTag>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="lg:col-span-3 lg:flex lg:items-start lg:justify-end lg:pr-2">
                    <OwnerBadge owner={post.author} className="text-[15px]" />
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </main>
      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ post */

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const lang = useLang();
  const t = copy[lang];
  const [attempt, setAttempt] = useState(0);
  const state = useJson<ApiBlogPost>(slug ? `/api/blog/${encodeURIComponent(slug)}?lang=${lang}` : null, attempt);

  const post = state.kind === "ready" ? state.data : null;
  const headings = useMemo(
    () => (post ? parseMarkdown(post.body ?? "").filter((b) => b.t === "h" && b.level <= 2) : []).map((b) => (b.t === "h" ? { id: b.id, text: plainText(b.c) } : null)).filter(Boolean) as { id: string; text: string }[],
    [post],
  );

  if (!post) {
    return (
      <>
        <Navbar />
        {state.kind === "notFound" && <SEO title={t.notFoundTitle} noindex />}
        <main className={`${container} min-h-[70svh] pt-36 pb-24 lg:pt-44`} role="main" aria-busy={state.kind === "loading"}>
          <IndexLink n="←" to={lp("/blog", lang)}>
            {t.back}
          </IndexLink>
          <div className={state.kind === "loading" ? "" : "mt-10 max-w-[40rem]"}>
            {state.kind === "loading" ? (
              <ServerSlot name="post">
                <div aria-hidden="true" className="space-y-4">
                  <div className="h-4 w-40 bg-secondary" />
                  <div className="h-14 w-full bg-secondary" />
                  <div className="h-14 w-2/3 bg-secondary" />
                  <p className="sr-only">{t.loading}</p>
                </div>
              </ServerSlot>
            ) : state.kind === "notFound" ? (
              <div className="border-t border-line pt-10">
                <h1 className="t-h2 text-foreground">{t.notFoundTitle}</h1>
                <p className="mt-4">{t.notFoundText}</p>
                <div className="mt-8">
                  <SplitButton to={lp("/blog", lang)}>{t.back}</SplitButton>
                </div>
              </div>
            ) : (
              <Quiet title={t.offlineTitle} text={t.offlineText}>
                <TicksButton onClick={() => setAttempt((a) => a + 1)}>{t.retry}</TicksButton>
              </Quiet>
            )}
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const author = personById(post.author);
  const published = post.publishedAt ?? post.createdAt;
  const jsonLd = [
    {
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: published,
      dateModified: post.updatedAt,
      inLanguage: post.lang,
      ...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
      author: { "@type": "Person", name: author.name, url: author.site.href },
      publisher: { "@type": "Organization", name: company.name, url: company.url },
      keywords: post.tags.join(", "),
    },
  ];

  return (
    <>
      <Navbar />
      <SEO title={post.title} description={post.excerpt} keywords={post.tags.join(", ")} ogImage={post.coverImageUrl || undefined} ogType="article" jsonLd={jsonLd} />
      <main className={`${container} pt-36 pb-24 lg:pt-44 lg:pb-[104px]`} role="main">
        <IndexLink n="←" to={lp("/blog", lang)}>
          {t.back}
        </IndexLink>

        <article>
          <header className="mt-10 max-w-[64rem]">
            <Meta post={post} lang={lang} />
            <h1 className="mt-5 max-w-[22ch] font-display text-[clamp(2.25rem,4.6vw,4rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-balance text-foreground">
              {post.title}
            </h1>
            {post.excerpt && <p className="mt-6 max-w-[52ch] text-xl leading-[1.5]">{post.excerpt}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6">
              <OwnerBadge owner={post.author} link showSite />
              {post.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label={t.tags}>
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <AccentTag accent={tagAccent(tag)}>{tag}</AccentTag>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </header>

          {post.coverImageUrl && (
            <figure className="mt-12 aspect-[16/9] overflow-hidden border border-line bg-secondary">
              <img src={post.coverImageUrl} alt="" width={1600} height={900} className="h-full w-full object-cover" />
            </figure>
          )}

          <div className="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-6">
            {headings.length >= 3 && (
              <nav aria-label={t.toc} className="hidden lg:col-span-3 lg:block">
                <div className="sticky top-32">
                  <p className="label">{t.toc}</p>
                  <ol className="mt-4 space-y-2 border-l border-line">
                    {headings.map((h, i) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="-ml-px flex gap-3 border-l border-transparent py-1 pl-4 text-[15px] text-muted-foreground transition-colors duration-150 hover:border-foreground hover:text-foreground">
                          <span className="font-mono text-xs tabular-nums text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}
            <Markdown source={post.body ?? ""} className={`max-w-[68ch] ${headings.length >= 3 ? "lg:col-span-8 lg:col-start-5" : "lg:col-span-8 lg:col-start-3"}`} />
          </div>

          <footer className="mt-20 grid grid-cols-1 gap-x-6 gap-y-12 border-t border-line pt-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="label">{t.writtenBy}</p>
              <div className="mt-3">
                <OwnerBadge owner={post.author} link size={32} showSite />
              </div>
              <p className="mt-3 max-w-[40ch]">{author.focus[lang]}</p>
            </div>
            <div className="lg:col-span-7">
              <p className="t-h2 text-foreground">{t.ctaTitle}</p>
              <p className="mt-3 max-w-[48ch]">{t.ctaText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <SplitButton to={lp("/contact", lang)}>{t.cta}</SplitButton>
                <TicksButton to={lp("/blog", lang)}>{t.back}</TicksButton>
              </div>
            </div>
          </footer>
        </article>
      </main>
      <Footer />
    </>
  );
}
