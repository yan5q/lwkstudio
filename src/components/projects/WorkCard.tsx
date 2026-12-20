/** A project as a flat card: used where the 3D stream is off (reduced motion, no WebGL). */
import { Link } from "react-router-dom";
import { prefetch } from "@/lib/api";
import { lp, useLang } from "@/lib/i18n";
import { sized, type Work } from "@/lib/projects";
import { AccentTag } from "./AccentTag";
import { OwnerBadge } from "./OwnerBadge";

export function WorkCard({ work, index }: { work: Work; index?: number }) {
  const lang = useLang();
  const img = sized(work.image, 900);
  return (
    <article className="group relative flex flex-col border border-line bg-card">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-secondary">
        {img ? (
          <img src={img} alt="" width={900} height={563} loading="lazy" decoding="async" className="photo-zoom h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full items-end p-6">
            <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-muted-foreground">{work.name}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          {index !== undefined && <span className="label label-num tabular mr-1">{String(index + 1).padStart(2, "0")}</span>}
          <AccentTag accent={work.accent}>{work.category || work.kind}</AccentTag>
          {work.field && <AccentTag accent="line">{work.field}</AccentTag>}
        </div>
        <h3 className="t-h3 mt-4 text-foreground">
          <Link
            to={lp(`/project/${work.key}`, lang)}
            onMouseEnter={() => prefetch(`/api/projects/${work.key}`)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {work.name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-muted-foreground">{work.summary}</p>
        <div className="mt-auto pt-6">
          <OwnerBadge owner={work.owner} size={22} className="text-[15px]" />
        </div>
      </div>
    </article>
  );
}
