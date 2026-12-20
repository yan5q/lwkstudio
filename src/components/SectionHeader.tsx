import { useRef, type ReactNode } from "react";
import { usePageReveal } from "@/hooks/usePageReveal";

interface SectionHeaderProps {
  /** Mono eyebrow above the title ("SLUŽBY"). Only when it tells the reader something the title does not. */
  label?: string;
  /** Section number shown in the eyebrow, e.g. "01". */
  n?: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}

/**
 * One heading style for every section (brand manual 03.3): a Martian Mono eyebrow with an
 * accent number, an Unbounded headline in sentence case, a Funnel Sans lead. Left aligned.
 */
export function SectionHeader({ title, description, id, action, as = "h2" }: SectionHeaderProps) {
  const root = useRef<HTMLDivElement>(null);
  return as === "h1" ? (
    <PageTitle root={root} title={title} description={description} id={id} action={action} />
  ) : (
    <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mb-16">
      <div className="max-w-3xl">
        <h2 id={id} className="t-h1 text-foreground" style={{ fontSize: "clamp(2rem, 4.2vw, 3.75rem)", lineHeight: 1.04 }}>
          {title}
        </h2>
        {description && (
          <p className="mt-5 max-w-2xl text-lg leading-[1.5] text-muted-foreground lg:text-xl">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** The h1 variant: same look, a size up, plus the page entrance. */
function PageTitle({
  root,
  title,
  description,
  id,
  action,
}: Omit<SectionHeaderProps, "as"> & { root: React.RefObject<HTMLDivElement | null> }) {
  usePageReveal(root);
  return (
    <div ref={root} className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mb-16">
      <div className="max-w-4xl">
        <h1 id={id} data-reveal-title className="t-h1 text-foreground">
          {title}
        </h1>
        {description && <p data-reveal className="mt-6 max-w-2xl text-lg leading-[1.5] text-muted-foreground lg:text-xl">{description}</p>}
      </div>
      {action && <div data-reveal className="shrink-0">{action}</div>}
    </div>
  );
}
