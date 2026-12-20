/* eslint-disable react-refresh/only-export-components -- shared helpers live next to their components on purpose */
/**
 * 15-minute call slots: GET /api/booking/slots → { days: [{ date, slots: ISO[] }], minutes }.
 * One picker for /rezervace and the "pick a time" step of the contact brief.
 * When the API is down the picker stays calm and offers phone and email instead.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/contract";
import { company, people } from "@/data/site";
import { Notice } from "./form";

export interface Day {
  date: string;
  slots: string[];
}

const TZ = "Europe/Prague";
const locale = (lang: Lang) => (lang === "en" ? "en-GB" : "cs-CZ");

export const fmt = (lang: Lang) => ({
  time: new Intl.DateTimeFormat(locale(lang), { timeZone: TZ, hour: "2-digit", minute: "2-digit" }),
  long: new Intl.DateTimeFormat(locale(lang), { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }),
  month: new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }),
});

/** "čtvrtek 18. prosince v 10:30" / "Thursday 18 December at 10:30" */
export const slotLabel = (iso: string, lang: Lang) => {
  const f = fmt(lang);
  const d = new Date(iso);
  return `${f.long.format(d)} ${lang === "en" ? "at" : "v"} ${f.time.format(d)}`;
};

const WEEK = { cs: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"], en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] };
const utcDay = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

export function useSlots(enabled = true) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    return fetch("/api/booking/slots")
      .then((r) => r.json())
      .then((r) => {
        if (!r?.success || !Array.isArray(r.data?.days)) throw new Error();
        setDays(r.data.days as Day[]);
      })
      .catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    // data fetch on demand; load() sets state after the request resolves
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (enabled && !days) void load();
  }, [enabled, days, load]);
  return { days, failed, reload: load };
}

const copy = {
  cs: {
    loading: "Načítáme volné časy",
    failed: "Volné časy se teď nepodařilo načíst.",
    retry: "Zkusit znovu",
    orCall: "Zavolejte nebo napište, domluvíme se rovnou:",
    none: "Na příští týdny teď nemáme volný čas.",
    pickDay: "Den",
    pickTime: "Čas",
    morning: "Dopoledne",
    afternoon: "Odpoledne",
    free: (n: number) => `${n} ${n === 1 ? "volný čas" : n < 5 ? "volné časy" : "volných časů"}`,
    full: "obsazeno",
    tz: "Časy jsou v pražském čase.",
  },
  en: {
    loading: "Loading free times",
    failed: "We couldn't load the free times right now.",
    retry: "Try again",
    orCall: "Call or email us and we'll set it up directly:",
    none: "No free times in the next few weeks.",
    pickDay: "Day",
    pickTime: "Time",
    morning: "Morning",
    afternoon: "Afternoon",
    free: (n: number) => `${n} free ${n === 1 ? "time" : "times"}`,
    full: "full",
    tz: "Times are Prague time (CET).",
  },
};

/** Phone + email, the way out when the slots can't help. */
export function DirectContacts() {
  const denis = people.find((p) => p.id === "denis")!;
  return (
    <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
      {denis.phoneHref && (
        <li>
          <a href={denis.phoneHref} className="inline-flex min-h-11 items-center font-medium tabular underline decoration-line underline-offset-4 hover:decoration-foreground">
            {denis.phone}
          </a>
        </li>
      )}
      <li>
        <a href={`mailto:${company.emailIsPlaceholder ? denis.email : company.email}`} className="inline-flex min-h-11 items-center font-medium underline decoration-line underline-offset-4 hover:decoration-foreground">
          {company.emailIsPlaceholder ? denis.email : company.email}
        </a>
      </li>
    </ul>
  );
}

export function SlotPicker({
  lang,
  days,
  failed,
  reload,
  date,
  slot,
  onDate,
  onSlot,
  idPrefix,
  compact = false,
  headingLevel = 3,
}: {
  lang: Lang;
  days: Day[] | null;
  failed: boolean;
  reload: () => void;
  date: string | null;
  slot: string | null;
  onDate: (iso: string) => void;
  onSlot: (iso: string) => void;
  idPrefix: string;
  compact?: boolean;
  headingLevel?: 2 | 3;
}) {
  const t = copy[lang];
  const f = fmt(lang);
  const H = `h${headingLevel}` as "h2" | "h3";
  const byDate = useMemo(() => new Map((days ?? []).map((d) => [d.date, d.slots])), [days]);

  const weeks = useMemo(() => {
    if (!days?.length) return [];
    const first = utcDay(days[0].date), last = utcDay(days[days.length - 1].date);
    const start = new Date(first);
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const out: Date[][] = [];
    for (let d = new Date(start); d <= last; ) {
      const week: Date[] = [];
      for (let i = 0; i < 7; i++) {
        week.push(new Date(d));
        d.setUTCDate(d.getUTCDate() + 1);
      }
      out.push(week);
    }
    return out;
  }, [days]);

  if (failed) {
    return (
      <Notice tone="info">
        <p>
          {t.failed}{" "}
          <button type="button" onClick={reload} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
            {t.retry}
          </button>
        </p>
        <p className="mt-1 text-muted-foreground">{t.orCall}</p>
        <DirectContacts />
      </Notice>
    );
  }
  if (!days) {
    return (
      <div role="status" aria-live="polite" className="flex h-[19rem] flex-col justify-between border border-line bg-card p-4">
        <span className="label">{t.loading}</span>
        <div className="grid grid-cols-7 gap-1" aria-hidden="true">
          {Array.from({ length: 21 }, (_, i) => (
            <span key={i} className="h-11 bg-muted motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    );
  }
  if (!days.length) {
    return (
      <Notice tone="info">
        <p>{t.none}</p>
        <p className="mt-1 text-muted-foreground">{t.orCall}</p>
        <DirectContacts />
      </Notice>
    );
  }

  const slots = date ? byDate.get(date) ?? [] : [];
  const hour = (s: string) => +f.time.format(new Date(s)).slice(0, 2);
  const groups: [string, string[]][] = [
    [t.morning, slots.filter((s) => hour(s) < 12)],
    [t.afternoon, slots.filter((s) => hour(s) >= 12)],
  ];

  return (
    <div className={compact ? "grid gap-8 md:grid-cols-2" : "grid gap-8"}>
      <div>
        <H className="label mb-3" id={`${idPrefix}-days`}>{t.pickDay}</H>
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEK[lang].map((d) => (
            <span key={d} className="label pb-1" aria-hidden="true">{d}</span>
          ))}
        </div>
        <div role="group" aria-labelledby={`${idPrefix}-days`} className="space-y-1">
          {weeks.map((week, wi) => {
            const showMonth = wi === 0 || weeks[wi - 1][0].getUTCMonth() !== week[0].getUTCMonth();
            return (
              <div key={isoOf(week[0])}>
                {showMonth && <p className="mb-1 mt-3 text-sm font-medium text-muted-foreground first-letter:uppercase">{f.month.format(week[0])}</p>}
                <div className="grid grid-cols-7 gap-1">
                  {week.map((d) => {
                    const iso = isoOf(d);
                    const free = byDate.get(iso)?.length ?? 0;
                    const on = date === iso;
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={!free}
                        onClick={() => onDate(iso)}
                        aria-pressed={on}
                        aria-label={`${f.long.format(new Date(`${iso}T11:00:00Z`))}, ${free ? t.free(free) : t.full}`}
                        className={`press relative flex h-11 items-center justify-center font-mono text-sm tabular duration-150 sm:h-12 ${
                          on
                            ? "bg-foreground text-background"
                            : free
                              ? "border border-input-border bg-card text-foreground hover-line"
                              : "text-muted-foreground/50"
                        }`}
                      >
                        {d.getUTCDate()}
                        {free > 0 && !on && <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-1 bg-lead" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{t.tz}</p>
      </div>

      <div>
        <H className="label mb-3" id={`${idPrefix}-times`}>
          {t.pickTime}
          {date && <span className="ml-2 normal-case text-foreground">· {f.long.format(new Date(`${date}T11:00:00Z`))}</span>}
        </H>
        {!date ? (
          <p className="border border-dashed border-line px-4 py-6 text-[15px] text-muted-foreground">
            {lang === "en" ? "Pick a day first. Days with a dot have free times." : "Nejdřív vyberte den. Dny s tečkou mají volné časy."}
          </p>
        ) : (
          <div role="group" aria-labelledby={`${idPrefix}-times`} className="enter space-y-4" key={date}>
            {groups.map(([label, list]) =>
              list.length ? (
                <div key={label}>
                  <p className="mb-2 text-sm text-muted-foreground">{label}</p>
                  <div className="grid grid-cols-3 gap-1 sm:grid-cols-4">
                    {list.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onSlot(s)}
                        aria-pressed={slot === s}
                        className={`press h-12 border font-mono text-sm tabular duration-150 ${
                          slot === s ? "border-foreground bg-foreground text-background" : "border-input-border bg-card text-foreground hover-line"
                        }`}
                      >
                        {f.time.format(new Date(s))}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>
    </div>
  );
}
