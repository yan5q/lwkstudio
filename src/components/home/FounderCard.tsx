import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { MonogramTile } from "@/components/Logo";
import { Tag, iconProps } from "@/components/brand";
import type { Person } from "@/data/site";
import { founderStory } from "@/data/home";
import type { Lang } from "@/lib/contract";

const copy = {
  cs: { site: "Vlastní web", phone: "Telefon", email: "E-mail", soon: "doplníme", focus: "Na starosti" },
  en: { site: "Own website", phone: "Phone", email: "Email", soon: "coming soon", focus: "Leads" },
};

/**
 * One founder, square card, 1px lines, monogram avatar in the person's accent (no portraits).
 * `full` adds the bio, facts and contacts (Studio page); the compact one is for the home block.
 */
export function FounderCard({ person, lang, full = false }: { person: Person; lang: Lang; full?: boolean }) {
  const t = copy[lang];
  const story = founderStory[person.id];
  return (
    <article className="flex h-full flex-col border border-border bg-card">
      <div className="flex items-start gap-5 p-6 sm:p-8">
        <MonogramTile size={full ? 72 : 56} tone={person.accent} />
        <div className="min-w-0">
          <h3 className="t-h3 text-foreground">{person.name}</h3>
          <p className="label mt-2">{person.role[lang]}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-border p-6 sm:p-8">
        <p className="text-[1.0625rem] leading-[1.5] text-foreground">{person.focus[lang]}</p>

        {full && (
          <>
            <p className="mt-5 leading-[1.6] text-muted-foreground">{story.bio[lang]}</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={t.focus}>
              {story.facts[lang].map((f) => (
                <li key={f}><Tag accent="line">{f}</Tag></li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-auto pt-8">
          <a
            href={person.site.href}
            target="_blank"
            rel="noopener noreferrer"
            className="idx-link"
            aria-label={`${t.site}: ${person.site.label}`}
          >
            <span className="idx-num">{t.site}</span>
            <span className="font-medium">{person.site.label}</span>
            <ArrowUpRight size={14} {...iconProps} className="idx-arrow" aria-hidden="true" />
          </a>

          {full && (
            <dl className="mt-6 grid grid-cols-1 border-t border-border text-[0.9375rem]">
              <Row label={t.email}>
                <a href={`mailto:${person.email}`} className="underline-offset-4 hover:underline">{person.email}</a>
              </Row>
              <Row label={t.phone}>
                {person.phoneIsPlaceholder || !person.phoneHref ? (
                  <span className="inline-flex flex-wrap items-center gap-2 text-muted-foreground">
                    <span className="tabular">{person.phone}</span>
                    <Tag accent="line">{t.soon}</Tag>
                  </span>
                ) : (
                  <a href={person.phoneHref} className="tabular underline-offset-4 hover:underline">{person.phone}</a>
                )}
              </Row>
              {person.socials.map((s) => (
                <Row key={s.label} label={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    {s.label === "Instagram" ? "@" + s.href.split("/").filter(Boolean).pop() : lang === "cs" ? "Profil" : "Profile"}
                    <ArrowUpRight size={14} {...iconProps} aria-hidden="true" />
                  </a>
                </Row>
              ))}
            </dl>
          )}
        </div>
      </div>
    </article>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 border-b border-border py-2">
      <dt className="label">{label}</dt>
      <dd className="min-w-0 truncate text-right text-foreground">{children}</dd>
    </div>
  );
}
