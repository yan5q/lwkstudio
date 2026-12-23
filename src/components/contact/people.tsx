/**
 * The two managing directors, side by side as equals, and the "who do you want to talk to" choice.
 * Facts come from src/data/site.ts; the phone row shows only for a person who has a number.
 */
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { MonogramTile } from "@/components/Logo";
import { iconProps } from "@/components/brand";
import { people, type Person } from "@/data/site";
import type { Lang, PersonId } from "@/lib/contract";

const copy = {
  cs: { phone: "Telefon", email: "E-mail", site: "Vlastní web", any: "Kdokoli z nás", who: "S kým chcete mluvit?" },
  en: { phone: "Phone", email: "Email", site: "Own site", any: "Either of us", who: "Who would you like to talk to?" },
};

const linkClass =
  "inline-flex min-h-11 items-center gap-2 text-[17px] font-medium text-foreground underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-foreground";

export function PersonCard({ person, lang, headingLevel = 2 }: { person: Person; lang: Lang; headingLevel?: 2 | 3 }) {
  const t = copy[lang];
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="flex h-full flex-col border border-line bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <MonogramTile size={56} tone={person.accent} />
        <div className="min-w-0">
          <H className="t-h3">{person.name}</H>
          <p className="label mt-2">{person.role[lang]}</p>
        </div>
      </div>
      <p className="mt-6 max-w-[36ch] text-[17px] leading-[1.5]">{person.focus[lang]}</p>

      <dl className="mt-6 border-t border-line">
        <div className="grid grid-cols-[5rem_1fr] sm:grid-cols-[7rem_1fr] items-center gap-3 border-b border-line py-1">
          <dt className="label">{t.email}</dt>
          <dd className="min-w-0">
            <a href={`mailto:${person.email}`} className={`${linkClass} [overflow-wrap:anywhere]`}>
              <Mail size={16} {...iconProps} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              {person.email}
            </a>
          </dd>
        </div>
        {person.phoneHref && (
          <div className="grid grid-cols-[5rem_1fr] sm:grid-cols-[7rem_1fr] items-center gap-3 border-b border-line py-1">
            <dt className="label">{t.phone}</dt>
            <dd>
              <a href={person.phoneHref} className={`${linkClass} tabular`}>
                <Phone size={16} {...iconProps} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                {person.phone}
              </a>
            </dd>
          </div>
        )}
        <div className="grid grid-cols-[5rem_1fr] sm:grid-cols-[7rem_1fr] items-center gap-3 border-b border-line py-1">
          <dt className="label">{t.site}</dt>
          <dd>
            <a href={person.site.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {person.site.label}
              <ArrowUpRight size={16} {...iconProps} aria-hidden="true" />
            </a>
          </dd>
        </div>
      </dl>

      <ul className="mt-4 flex flex-wrap gap-x-5">
        {person.socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="idx-link text-[15px]">
              <span>{s.label}</span>
              <ArrowUpRight size={14} {...iconProps} className="idx-arrow" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function PeopleGrid({ lang, headingLevel = 2 }: { lang: Lang; headingLevel?: 2 | 3 }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {people.map((p) => (
        <PersonCard key={p.id} person={p} lang={lang} headingLevel={headingLevel} />
      ))}
    </div>
  );
}

export type PersonChoice = PersonId | "any";

export function PersonPicker({
  lang,
  value,
  onChange,
  name,
  legend,
}: {
  lang: Lang;
  value: PersonChoice;
  onChange: (v: PersonChoice) => void;
  name: string;
  legend?: string;
}) {
  const t = copy[lang];
  const options: { id: PersonChoice; label: string }[] = [
    ...people.map((p) => ({ id: p.id, label: p.name.split(" ")[0] })),
    { id: "any", label: t.any },
  ];
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-medium text-foreground">{legend ?? t.who}</legend>
      <div className="person-strip">
        {options.map((o) => (
          <label key={o.id} className="person-cell">
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
