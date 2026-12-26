/**
 * The four ways to start, side by side: book a call, price calculator (with a live
 * mini-estimate), client zone, and the brief form further down the page.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Tile, iconProps, type KitIcon } from "@/components/brand";
import type { Accent } from "@/data/site";
import type { Lang } from "@/lib/contract";
import { KINDS, KIND_ACCENT, KIND_EN, typical, type Kind } from "@/lib/estimate";
import { enPricing, usd } from "@/data/pricing.en";
import { RadioCell } from "./form";

const n = (v: number) => v.toLocaleString("cs-CZ");

/** English visitors see the dollar prices of the English price list; the rest is quoted. */
const EN_PRICE: Record<Kind, number | null> = {
  web: enPricing.website,
  eshop: null,
  app: enPricing.mobileApp,
  system: enPricing.custom ?? null,
};

const copy = {
  cs: {
    call: { title: "Zavolejme si", text: "15 minut po telefonu nebo přes video. Vyberete si čas, který vám sedí.", cta: "Vybrat čas" },
    calc: { title: "Spočítejte si cenu", text: "Pět otázek a víte, kolik to zhruba bude stát.", cta: "Otevřít kalkulačku", from: "od", typical: "Běžně", kind: "Co potřebujete" },
    zone: { title: "Klientská zóna", text: "Stav projektu, faktury a podklady. Přihlášení odkazem na e-mail, bez hesla.", cta: "Přihlásit se" },
    brief: { title: "Napište nám", text: "Zadání jednou větou, pár údajů a klidně i čas na hovor.", cta: "Na formulář" },
    note: "Ceny jsou orientační, přesnou nabídku pošleme po krátkém hovoru.",
    czech: "",
  },
  en: {
    call: { title: "Book a call", text: "15 minutes by phone or video. Pick a time in the form below, Prague time.", cta: "Pick a time" },
    calc: { title: "See the price", text: "Starting prices in US dollars for the most common projects.", cta: "Get a quote", from: "from", typical: "Typically", kind: "What you need" },
    zone: { title: "Client zone", text: "Project status, invoices and files. Sign in with an email link, no password.", cta: "Sign in" },
    brief: { title: "Write to us", text: "Your brief in one sentence, a few details, and a call time if you like.", cta: "Go to the form" },
    note: "These are starting prices; you get an exact fixed quote after a short call.",
    czech: " (in Czech)",
  },
};

function ToolCard({
  num,
  accent,
  icon,
  title,
  text,
  cta,
  to,
  href,
  children,
}: {
  num: string;
  accent: Accent;
  icon: KitIcon;
  title: string;
  text: string;
  cta: string;
  to?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  const linkClass = "idx-link mt-auto self-start pt-4 text-[15px] font-medium";
  const inner = (
    <>
      <span className="idx-num tabular">[{num}]</span>
      <span>{cta}</span>
      <ArrowUpRight size={14} {...iconProps} className="idx-arrow" aria-hidden="true" />
    </>
  );
  return (
    <article className="flex min-h-[17rem] flex-col border border-line bg-card p-6">
      <div className="flex items-center gap-3">
        <Tile accent={accent} icon={icon} size={28} />
        <h3 className="text-[19px] font-medium leading-tight font-sans">{title}</h3>
      </div>
      <p className="mt-3 text-[16px] leading-[1.5]">{text}</p>
      {children}
      {to ? <Link to={to} className={linkClass}>{inner}</Link> : <a href={href} className={linkClass}>{inner}</a>}
    </article>
  );
}

export function ContactTools({ lang, briefAnchor = "#brief" }: { lang: Lang; briefAnchor?: string }) {
  const t = copy[lang];
  const [kind, setKind] = useState<Kind>("web");
  const base = KINDS.find((k) => k.id === kind)!.base;
  const range = typical(kind);
  const enPrice = EN_PRICE[kind];
  const label = (k: Kind) => (lang === "en" ? KIND_EN[k].label : KINDS.find((x) => x.id === k)!.label);

  return (
    <div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4 [&>*]:border-0">
        <ToolCard
          num="01"
          accent="tomato"
          icon="cursor"
          title={t.call.title}
          text={t.call.text}
          cta={t.call.cta}
          {...(lang === "en" ? { href: `${briefAnchor}-call` } : { to: "/rezervace" })}
        />
        <ToolCard num="02" accent="butter" icon="sparkle" title={t.calc.title} text={t.calc.text} cta={t.calc.cta} {...(lang === "en" ? { href: briefAnchor } : { to: `/poptavka?typ=${kind}` })}>
          <fieldset className="mt-4">
            <legend className="label mb-2">{t.calc.kind}</legend>
            <div className="grid grid-cols-2 gap-1">
              {KINDS.map((k) => (
                <RadioCell key={k.id} name="tools-kind" checked={kind === k.id} onChange={() => setKind(k.id)} className="!min-h-11 !px-2.5 !text-[13px] leading-tight">
                  <span aria-hidden="true" className={`h-2 w-2 shrink-0 bg-tile-${KIND_ACCENT[k.id]}`} />
                  {label(k.id)}
                </RadioCell>
              ))}
            </div>
          </fieldset>
          {lang === "en" ? (
            <p className="mt-4 font-mono text-[13px] uppercase text-muted-foreground" aria-live="polite">
              {enPrice !== null && <>{t.calc.from}{" "}</>}
              <span className="tabular text-xl normal-case text-foreground">{enPrice !== null ? usd(enPrice) : "Custom quote"}</span>
            </p>
          ) : (
            <>
              <p className="mt-4 font-mono text-[13px] uppercase text-muted-foreground" aria-live="polite">
                {t.calc.from}{" "}
                <span className="tabular text-xl normal-case text-foreground">{n(base)}&nbsp;Kč</span>
              </p>
              <p className="mt-1 font-mono text-[12px] uppercase text-muted-foreground">
                {t.calc.typical} <span className="tabular text-foreground">{n(range.low)}–{n(range.high)}&nbsp;Kč</span>
              </p>
            </>
          )}
        </ToolCard>
        <ToolCard num="03" accent="cobalt" icon="globe" title={t.zone.title} text={t.zone.text} cta={t.zone.cta + t.czech} to="/klient" />
        <ToolCard num="04" accent="pool" icon="arrow" title={t.brief.title} text={t.brief.text} cta={t.brief.cta} href={briefAnchor} />
      </div>
      <p className="mt-4 text-sm">{t.note}</p>
    </div>
  );
}
