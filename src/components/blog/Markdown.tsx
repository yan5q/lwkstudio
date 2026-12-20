/**
 * Renders the tree from src/lib/markdown.ts as React elements. No innerHTML anywhere: React
 * escapes every string, and URLs were already checked by safeUrl().
 *
 * Type: Funnel Sans 19px body at ~68ch; Unbounded only for h2/h3 (≥ 24px); smaller headings
 * stay in Funnel Sans bold.
 */
import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { parseMarkdown, type Block, type Inline } from "@/lib/markdown";

function inline(nodes: Inline[], key = "i"): ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}.${i}`;
    switch (n.t) {
      case "text":
        return n.v;
      case "code":
        return (
          <code key={k} className="bg-secondary px-1.5 py-0.5 font-mono text-[0.82em] text-foreground">
            {n.v}
          </code>
        );
      case "strong":
        return (
          <strong key={k} className="font-bold text-foreground">
            {inline(n.c, k)}
          </strong>
        );
      case "em":
        return <em key={k}>{inline(n.c, k)}</em>;
      case "br":
        return <br key={k} />;
      case "img":
        return <img key={k} src={n.src} alt={n.alt} title={n.title} loading="lazy" decoding="async" className="inline max-h-[1.4em] align-middle" />;
      case "link": {
        const cls = "text-accent-text underline decoration-1 underline-offset-[3px] hover:decoration-2";
        if (n.href.startsWith("/") || n.href.startsWith("#")) {
          return n.href.startsWith("#") ? (
            <a key={k} href={n.href} title={n.title} className={cls}>
              {inline(n.c, k)}
            </a>
          ) : (
            <Link key={k} to={n.href} title={n.title} className={cls}>
              {inline(n.c, k)}
            </Link>
          );
        }
        const external = /^https?:/i.test(n.href);
        return (
          <a key={k} href={n.href} title={n.title} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : { rel: "noopener" })}>
            {inline(n.c, k)}
          </a>
        );
      }
    }
  });
}

function block(b: Block, i: number): ReactNode {
  const k = `b${i}`;
  switch (b.t) {
    case "h": {
      // h1 in a post body is demoted: the page already has its h1
      if (b.level <= 2)
        return (
          <h2 key={k} id={b.id} className="mt-16 scroll-mt-32 font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem]">
            {inline(b.c, k)}
          </h2>
        );
      if (b.level === 3)
        return (
          <h3 key={k} id={b.id} className="mt-12 scroll-mt-32 font-display text-[1.5rem] font-medium leading-[1.2] tracking-[-0.015em] text-foreground">
            {inline(b.c, k)}
          </h3>
        );
      return (
        <h4 key={k} id={b.id} className="mt-10 scroll-mt-32 font-sans text-xl font-bold tracking-normal text-foreground">
          {inline(b.c, k)}
        </h4>
      );
    }
    case "p":
      return (
        <p key={k} className="mt-6">
          {inline(b.c, k)}
        </p>
      );
    case "ul":
      return (
        <ul key={k} className="mt-6 space-y-2">
          {b.items.map((it, j) => (
            <li key={j} className="relative pl-6 before:absolute before:left-0 before:top-[0.68em] before:h-[7px] before:w-[7px] before:bg-lead">
              {inline(it, `${k}.${j}`)}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={k} start={b.start} className="mt-6 space-y-2">
          {b.items.map((it, j) => (
            <li key={j} className="relative pl-10">
              <span className="absolute left-0 top-[0.3em] font-mono text-[0.8em] tabular-nums text-accent-text" aria-hidden="true">
                {String(b.start + j).padStart(2, "0")}
              </span>
              {inline(it, `${k}.${j}`)}
            </li>
          ))}
        </ol>
      );
    case "code":
      return (
        <pre key={k} className="mt-8 overflow-x-auto border border-line bg-card p-5 font-mono text-[0.8rem] leading-[1.7] text-foreground">
          <code data-lang={b.lang || undefined}>{b.v}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote key={k} className="mt-8 border-l-2 border-lead pl-6 text-[1.25rem] leading-[1.5] text-foreground [&>*:first-child]:mt-0">
          {b.c.map(block)}
        </blockquote>
      );
    case "hr":
      return <hr key={k} className="my-14 border-0 border-t border-line" />;
    case "img":
      return (
        <figure key={k} className="mt-10">
          <img src={b.src} alt={b.alt} title={b.title} loading="lazy" decoding="async" className="w-full border border-line bg-secondary" />
          {(b.title || b.alt) && <figcaption className="label mt-3 normal-case">{b.title || b.alt}</figcaption>}
        </figure>
      );
  }
}

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const tree = useMemo(() => parseMarkdown(source), [source]);
  return <div className={`text-[1.1875rem] leading-[1.6] text-foreground/90 [&>*:first-child]:mt-0 ${className}`}>{tree.map(block)}</div>;
}
