import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { Rebus, SplitButton, TicksButton, iconProps, container } from "@/components/brand";
import { fieldLabel, heroTop, inputClass as baseInput } from "@/components/landing";
import { usePageReveal } from "@/hooks/usePageReveal";
import { metaForPath } from "@/data/pages";
import { LEAD_SHEETS, type LeadsData } from "@/components/three/toolScenes";
import {
  CONVERSION_CEILING,
  MAX_MULTIPLIER,
  PROBLEMS,
  estimateLostLeads,
  formatCount,
  formatKc,
  formatRange,
} from "@/lib/lostLeads";

const inputClass = `${baseInput} font-mono tabular-nums`;
const labelClass = fieldLabel;
const pct = (n: number) => `${new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 }).format(n * 100)} %`;

interface NumberFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}

/** A number box with a slider under it; both edit the same value. */
function NumberField({ id, label, hint, value, onChange, min, max, step, suffix }: NumberFieldProps) {
  const [text, setText] = useState(String(value));
  const set = (n: number) => {
    const v = Math.max(0, Math.min(n, max * 10));
    onChange(v);
    setText(String(v));
  };
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          className={`${inputClass} ${suffix ? "pr-14" : ""}`}
          value={text}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d]/g, "");
            setText(raw);
            if (raw) onChange(Math.min(Number(raw), max * 10));
          }}
          onBlur={() => set(Number(text) || 0)}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-mono text-sm text-muted-foreground">{suffix}</span>}
      </div>
      <input
        type="range"
        aria-label={`${label}, posuvník`}
        className="range mt-3 w-full"
        min={min}
        max={max}
        step={step}
        value={Math.min(value, max)}
        style={{ "--fill": `${((Math.min(value, max) - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => set(Number(e.target.value))}
      />
      {hint && <p id={`${id}-hint`} className="mt-1 text-[15px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function LostLeadsPage() {
  const [visitors, setVisitors] = useState(1500);
  const [inquiries, setInquiries] = useState(8);
  const [orderValue, setOrderValue] = useState(15000);
  const [closeRate, setCloseRate] = useState(30);
  const [problems, setProblems] = useState<string[]>(["mobile", "cta"]);

  const est = useMemo(
    () => estimateLostLeads({ visitors, inquiries, orderValue, closeRate: closeRate / 100, problems }),
    [visitors, inquiries, orderValue, closeRate, problems],
  );
  const sceneData = useMemo<LeadsData>(() => ({ lost: est.lostShare * LEAD_SHEETS }), [est.lostShare]);
  // on phones the result sits below the form: a small bar keeps the number in sight until it scrolls in
  const resultRef = useRef<HTMLElement>(null);
  const [resultVisible, setResultVisible] = useState(false);
  useEffect(() => {
    const el = resultRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setResultVisible(e.isIntersecting), { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const meta = metaForPath("/kalkulacka")!;
  const hero = useRef<HTMLDivElement>(null);
  usePageReveal(hero);
  const toggle = (id: string) => setProblems((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const [lo, hi] = est.extraInquiries;
  const nothing = !problems.length || hi < 0.05;
  const tooFew = inquiries > visitors;

  return (
    <>
      <Navbar />
      <SEO
        rawTitle
        title={meta.title}
        description={meta.description}
        keywords="kolik stojí starý web, ušlé poptávky, konverze webu kalkulačka, nový web pro firmu"
        ogImage={meta.ogImage}
      />
      <main className="min-h-screen">
        <div ref={hero} className={`${container} ${heroTop}`}>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1">
              <h1 id="page-title" data-reveal-title className="t-h1 max-w-[14ch] text-foreground">
                Kolik <Rebus fill="tomato" icon="arrow" /> vás stojí starý web?
              </h1>
              <p data-reveal className="t-body t-body-lg mt-6 max-w-lg text-muted-foreground">
                Zadejte pár čísel ze svého webu a zaškrtněte, co ho trápí. Spočítáme, kolik poptávek a peněz vám odhadem utíká.
              </p>
              <div data-reveal>
                <Scene3D variant="leads" progress={1} data={sceneData} className="mt-6 h-56 sm:h-72 lg:h-80" />
                <p className="label normal-case">
                  Na hromádce jsou poptávky, které vám chodí. Ty, které padají ze stolu, vám odhadem bere starý web.
                </p>
              </div>
            </div>

            <form
              data-reveal
              onSubmit={(e) => e.preventDefault()}
              className="min-w-0 space-y-8 border border-line bg-card p-6 sm:p-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-start"
              aria-label="Údaje o vašem webu"
            >
              <NumberField id="ll-visitors" label="Návštěvníků za měsíc" value={visitors} onChange={setVisitors}
                min={100} max={20000} step={100} hint="Najdete v Google Analytics. Když nevíte, odhadněte." />
              <NumberField id="ll-inquiries" label="Poptávek za měsíc teď" value={inquiries} onChange={setInquiries}
                min={0} max={100} step={1} hint="Formuláře, e-maily a telefonáty, které přišly přes web." />
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                <NumberField id="ll-value" label="Průměrná zakázka" value={orderValue} onChange={setOrderValue}
                  min={1000} max={200000} step={1000} suffix="Kč" />
                <NumberField id="ll-close" label="Z poptávky je zakázka" value={closeRate} onChange={(n) => setCloseRate(Math.min(100, n))}
                  min={5} max={100} step={5} suffix="%" />
              </div>

              <fieldset>
                <legend className={labelClass}>Co váš web trápí?</legend>
                <div className="space-y-2">
                  {PROBLEMS.map((p) => {
                    const on = problems.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer gap-3 border px-4 py-3 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring ${
                          on ? "border-foreground bg-background" : "border-line bg-input hover:border-foreground/60"
                        }`}
                      >
                        <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(p.id)} />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${on ? "border-tomato bg-tomato text-charcoal" : "border-input-border"}`}
                        >
                          {on && <Check size={14} {...iconProps} strokeWidth={2.5} />}
                        </span>
                        <span>
                          <span className="block font-medium text-foreground">{p.label}</span>
                          <span className="block text-[15px] text-muted-foreground">{p.hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <p className="text-[15px] text-muted-foreground">
                Nevíte, co web trápí?{" "}
                <Link to="/audit-webu" className="text-foreground underline underline-offset-4">Nechte si ho zdarma změřit</Link>.
              </p>
            </form>

            <section ref={resultRef} id="vysledek" aria-live="polite" aria-label="Výsledek" className="scroll-mt-28 lg:col-span-6 lg:col-start-1 lg:row-start-2">
              {tooFew ? (
                <p className="border border-line bg-card px-5 py-4 text-muted-foreground">
                  Poptávek je víc než návštěvníků. Zkontrolujte prosím čísla.
                </p>
              ) : nothing ? (
                <div className="border-t border-foreground pt-6">
                  <p className="t-h3 text-foreground">Vypadá to, že moc neztrácíte.</p>
                  <p className="mt-3 max-w-lg text-muted-foreground">
                    {problems.length
                      ? "S tak malým počtem poptávek je odhad blízko nule. Víc řekne audit webu."
                      : "Když web nic netrápí, nový nepotřebujete. Jestli si nejste jistí, ověřte to bezplatným auditem."}
                  </p>
                  <TicksButton to="/audit-webu" className="mt-6">Audit webu zdarma</TicksButton>
                </div>
              ) : (
                <div className="border-t border-foreground pt-6">
                  <p className="label">Odhadem vám web bere</p>
                  <p className="mt-3 font-mono text-4xl font-medium tracking-[-0.03em] tabular-nums text-foreground sm:text-5xl">
                    {formatRange(est.yearlyRevenue[0], est.yearlyRevenue[1], formatKc)}
                  </p>
                  <p className="label mt-2">tržeb ročně</p>
                  <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-5">
                    <div>
                      <dt className="label">Ušlé poptávky</dt>
                      <dd className="mt-2 font-mono text-2xl font-medium tabular-nums text-foreground">
                        {formatRange(lo, hi, formatCount)} <span className="font-sans text-base font-normal text-muted-foreground">měsíčně</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="label">Z návštěvníků teď poptá</dt>
                      <dd className="mt-2 font-mono text-2xl font-medium tabular-nums text-foreground">{pct(est.conversion)}</dd>
                    </div>
                  </dl>
                  <p className="mt-6 max-w-lg text-muted-foreground">
                    Pro srovnání: nový prezentační web stojí od <span className="font-mono tabular-nums text-foreground">8&nbsp;000&nbsp;Kč</span> a cenu znáte předem.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <SplitButton to="/poptavka?typ=web">Spočítat cenu nového webu</SplitButton>
                    <TicksButton to="/audit-webu">Změřit současný web</TicksButton>
                  </div>
                </div>
              )}

              <details className="group mt-10 border-t border-line pt-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  Jak to počítáme
                  <span aria-hidden="true" className="font-mono text-muted-foreground transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 space-y-3 text-[15px] leading-[1.6] text-muted-foreground">
                  <p>
                    Je to odhad, ne slib. Vychází z vašich čísel: dnes vám poptá <span className="font-mono tabular-nums">{pct(est.conversion)}</span> návštěvníků.
                    Ke každému zaškrtnutému problému počítáme, o kolik víc lidí by se ozvalo, kdyby byl vyřešený:
                  </p>
                  <ul className="border-b border-line">
                    {PROBLEMS.map((p) => (
                      <li key={p.id} className={`flex justify-between gap-4 border-t border-line py-2 ${problems.includes(p.id) ? "text-foreground" : ""}`}>
                        <span>{p.label}</span>
                        <span className="shrink-0 font-mono text-sm tabular-nums">+{Math.round(p.lift[0] * 100)} až {Math.round(p.lift[1] * 100)} %</span>
                      </li>
                    ))}
                  </ul>
                  <p>
                    Tahle procenta jsou náš předpoklad z praxe, ne statistika. Účinky se násobí, ale dohromady nejvýš
                    {" "}{MAX_MULTIPLIER}× víc poptávek a nejvýš {pct(CONVERSION_CEILING)} návštěvníků, kteří poptají.
                    {est.capped ? " Tady se strop uplatnil." : ""} Ušlé tržby = ušlé poptávky × kolik z nich je zakázka × průměrná zakázka × 12 měsíců.
                    Částky zaokrouhlujeme, přesnost na korunu by byla falešná.
                  </p>
                </div>
              </details>
            </section>
          </div>
        </div>
      </main>
      {!resultVisible && !nothing && !tooFew && (
        <a
          href="#vysledek"
          className="fixed inset-x-3 z-40 flex items-center justify-between gap-3 border border-line bg-card px-4 py-3 shadow-lg lg:hidden"
          style={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom))" }}
        >
          <span className="min-w-0">
            <span className="label block">Odhadem vám web bere ročně</span>
            <span className="mt-0.5 block truncate font-mono text-[15px] font-medium tabular-nums text-foreground">
              {formatRange(est.yearlyRevenue[0], est.yearlyRevenue[1], formatKc)}
            </span>
          </span>
          <ArrowDown size={18} {...iconProps} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        </a>
      )}
      <Footer />
    </>
  );
}
