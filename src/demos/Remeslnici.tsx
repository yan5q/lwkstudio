import { useMemo, useState } from "react";
import "@fontsource-variable/archivo";
import { Bath, Camera, ChefHat, Hammer, Home, Layers, Phone, Ruler, Wrench } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoPage, useDemoSubmit } from "./hooks";

type Page = "uvod" | "realizace" | "kalkulacka" | "kontakt";
const nav: { id: Page; label: string }[] = [
  { id: "uvod", label: "Úvod" },
  { id: "realizace", label: "Realizace" },
  { id: "kalkulacka", label: "Kalkulačka" },
  { id: "kontakt", label: "Poptávka" },
];

const works = [
  { t: "Koupelna s walk-in sprchou", place: "Praha 6, Břevnov", kind: "Koupelny", time: "3 týdny", icon: Bath },
  { t: "Kuchyň s ostrůvkem", place: "Černošice", kind: "Kuchyně", time: "2 týdny", icon: ChefHat },
  { t: "Byt 3+1 od jádra", place: "Praha 4, Nusle", kind: "Byty", time: "9 týdnů", icon: Home },
  { t: "Dubová podlaha v obýváku", place: "Praha 5, Smíchov", kind: "Podlahy", time: "4 dny", icon: Layers },
  { t: "Malá koupelna s vanou", place: "Beroun", kind: "Koupelny", time: "2,5 týdne", icon: Bath },
  { t: "Byt 2+kk po nájemnících", place: "Praha 10, Vršovice", kind: "Byty", time: "5 týdnů", icon: Home },
  { t: "Vinylová podlaha v celém bytě", place: "Říčany", kind: "Podlahy", time: "1 týden", icon: Layers },
  { t: "Kuchyň a jídelna", place: "Praha 8, Karlín", kind: "Kuchyně", time: "3 týdny", icon: ChefHat },
];
const kinds = ["Vše", "Koupelny", "Kuchyně", "Byty", "Podlahy"];

const rates = {
  koupelna: { label: "Koupelna", perM2: 21000, base: 35000 },
  kuchyn: { label: "Kuchyň (bez linky)", perM2: 9000, base: 20000 },
  byt: { label: "Celý byt", perM2: 11000, base: 60000 },
  podlaha: { label: "Podlaha", perM2: 1400, base: 3000 },
};
type RateKey = keyof typeof rates;
const levels = [
  { id: "zaklad", label: "Základ", k: 0.85 },
  { id: "standard", label: "Standard", k: 1 },
  { id: "nadstandard", label: "Nadstandard", k: 1.35 },
];

const ink = "#1f2a24";
const lime = "#e8ff5a";
const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-none px-6 text-[15px] font-bold uppercase tracking-wide";

export default function Remeslnici() {
  const [page, go] = useDemoPage<Page>("uvod");
  const [calc, setCalc] = useState<{ type: RateKey; m2: number; level: string } | null>(null);

  return (
    <div className="min-h-screen bg-[#f4f3ee] text-[#1f2a24]" style={{ fontFamily: "'Archivo Variable', sans-serif" }}>
      <header className="sticky top-11 z-50 border-b border-black/10 bg-[#f4f3ee]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <button type="button" onClick={() => go("uvod")} className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center" style={{ background: ink, color: lime }}>
              <Hammer size={17} strokeWidth={2} aria-hidden="true" />
            </span>
            VRBA
          </button>
          <nav aria-label="Menu ukázky" className="hidden flex-1 gap-1 md:flex">
            {nav.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => go(n.id)}
                aria-current={page === n.id ? "page" : undefined}
                className={`h-10 px-3 text-sm font-semibold ${page === n.id ? "underline decoration-2 underline-offset-8" : "text-black/60 hover:text-black"}`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <a href="#tel" onClick={(e) => e.preventDefault()} className="ml-auto inline-flex h-10 items-center gap-2 px-4 text-sm font-bold" style={{ background: ink, color: lime }}>
            <Phone size={15} aria-hidden="true" /> 123 456 789
          </a>
        </div>
        <nav aria-label="Menu ukázky, telefon" className="flex overflow-x-auto border-t border-black/10 md:hidden">
          {nav.map((n) => (
            <button key={n.id} type="button" onClick={() => go(n.id)} className={`h-11 flex-1 whitespace-nowrap px-3 text-sm font-semibold ${page === n.id ? "bg-black/5" : "text-black/60"}`}>
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      {page === "uvod" && <Uvod go={go} />}
      {page === "realizace" && <Realizace go={go} />}
      {page === "kalkulacka" && <Kalkulacka onSend={(c) => { setCalc(c); go("kontakt"); }} />}
      {page === "kontakt" && <Kontakt calc={calc} />}

      <footer className="mt-10" style={{ background: ink, color: "#d7dccf" }}>
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
          <div>
            <p className="text-lg font-extrabold text-white">VRBA rekonstrukce</p>
            <p className="mt-2 text-sm leading-relaxed">Koupelny, kuchyně a byty na klíč. Praha a 30 km okolo.</p>
          </div>
          <div className="text-sm leading-7">
            <p className="font-bold text-white">Kontakt</p>
            <p>+420 123 456 789</p>
            <p>info@vrba.example</p>
          </div>
          <div className="text-sm leading-7">
            <p className="font-bold text-white">Provozovna</p>
            <p>Po až Pá 7:00 až 17:00</p>
            <p>Obhlídka zdarma</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Uvod({ go }: { go: (p: Page) => void }) {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.2fr_1fr] lg:py-20">
        <div>
          <p className="inline-block px-2 py-1 text-xs font-bold uppercase tracking-wider" style={{ background: lime }}>Volné termíny od března</p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-7xl" style={{ fontStretch: "85%" }}>
            Rekonstrukce bez&nbsp;starostí. Od jádra po&nbsp;klíč.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-black/70">
            Koupelny, kuchyně a celé byty v Praze a okolí. Jedna parta, jeden termín, jedna pevná cena po obhlídce.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => go("kalkulacka")} className={btn} style={{ background: ink, color: lime }}>
              <Ruler size={18} aria-hidden="true" /> Spočítat cenu
            </button>
            <button type="button" onClick={() => go("realizace")} className={`${btn} border-2 border-current`}>
              Naše realizace
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <PhotoSlot icon={Bath} label="Koupelna, Břevnov" className="col-span-2 aspect-[16/10]" tone="#c9cfc2" ink="#1f2a2466" />
          <PhotoSlot icon={ChefHat} label="Kuchyň, Karlín" className="aspect-square" tone="#dad6c8" ink="#1f2a2466" />
          <PhotoSlot icon={Layers} label="Podlaha, Smíchov" className="aspect-square" tone="#bfc7b8" ink="#1f2a2466" />
        </div>
      </section>

      <section style={{ background: ink, color: "#e9ece4" }}>
        <div className="mx-auto grid max-w-6xl gap-px px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Bath, t: "Koupelny", d: "Od bourání po silikon. Obklady, sanita, elektro i voda." },
            { icon: ChefHat, t: "Kuchyně", d: "Rozvody, obklad za linkou, montáž linky od truhláře." },
            { icon: Home, t: "Celé byty", d: "Dispozice, stěrky, podlahy, dveře. Předáme vymalované." },
            { icon: Wrench, t: "Drobné opravy", d: "Pro stálé zákazníky i výměna baterie nebo dveří." },
          ].map((s) => (
            <div key={s.t} className="p-5">
              <s.icon size={28} strokeWidth={1.5} style={{ color: lime }} aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold text-white">{s.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Jak to probíhá</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-4">
          {["Zavoláte nebo pošlete fotky", "Obhlídka zdarma do týdne", "Pevná cena a termín písemně", "Hotovo a uklizeno"].map((s, i) => (
            <li key={s} className="border-t-4 pt-4" style={{ borderColor: ink }}>
              <span className="text-sm font-bold text-black/50">0{i + 1}</span>
              <p className="mt-1 text-lg font-bold leading-snug">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Realizace({ go }: { go: (p: Page) => void }) {
  const [kind, setKind] = useState("Vše");
  const list = works.filter((w) => kind === "Vše" || w.kind === kind);
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Realizace</h1>
      <p className="mt-3 max-w-xl text-black/70">Fotky přidává majitel sám z telefonu, hned po předání zakázky.</p>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtr realizací">
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className="h-10 border-2 px-4 text-sm font-bold"
            style={kind === k ? { background: ink, color: lime, borderColor: ink } : { borderColor: "#1f2a2433" }}
          >
            {k}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((w) => (
          <li key={w.t}>
            <PhotoSlot icon={w.icon} label={w.kind} className="aspect-[4/3]" tone="#d3d6cb" ink="#1f2a2455" />
            <h2 className="mt-3 text-lg font-bold">{w.t}</h2>
            <p className="text-sm text-black/60">{w.place} · {w.time}</p>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => go("kontakt")} className={`${btn} mt-12`} style={{ background: ink, color: lime }}>
        Chci podobnou realizaci
      </button>
    </section>
  );
}

function Kalkulacka({ onSend }: { onSend: (c: { type: RateKey; m2: number; level: string }) => void }) {
  const [type, setType] = useState<RateKey>("koupelna");
  const [m2, setM2] = useState(6);
  const [level, setLevel] = useState("standard");
  const k = levels.find((l) => l.id === level)!.k;
  const price = useMemo(() => {
    const r = rates[type];
    const mid = (r.base + r.perM2 * m2) * k;
    const round = (n: number) => Math.round(n / 1000) * 1000;
    return [round(mid * 0.9), round(mid * 1.1)];
  }, [type, m2, k]);
  const max = type === "byt" ? 120 : type === "podlaha" ? 150 : 30;

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Kolik to bude stát?</h1>
        <p className="mt-3 max-w-lg text-black/70">Orientační cena podle našich posledních zakázek. Pevnou cenu dostanete po obhlídce.</p>

        <fieldset className="mt-8">
          <legend className="text-sm font-bold uppercase tracking-wide text-black/60">Co rekonstruujete</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(rates) as RateKey[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={type === r}
                onClick={() => { setType(r); setM2(r === "byt" ? 60 : r === "podlaha" ? 40 : 6); }}
                className="min-h-12 border-2 px-3 text-left text-sm font-bold"
                style={type === r ? { background: ink, color: lime, borderColor: ink } : { borderColor: "#1f2a2433" }}
              >
                {rates[r].label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="m2" className="flex justify-between text-sm font-bold uppercase tracking-wide text-black/60">
            Plocha <span className="text-black">{m2} m²</span>
          </label>
          <input id="m2" type="range" min={2} max={max} value={m2} onChange={(e) => setM2(+e.target.value)} className="mt-3 w-full accent-[#1f2a24]" />
        </div>

        <fieldset className="mt-8">
          <legend className="text-sm font-bold uppercase tracking-wide text-black/60">Materiály</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {levels.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={level === l.id}
                onClick={() => setLevel(l.id)}
                className="h-12 border-2 text-sm font-bold"
                style={level === l.id ? { background: ink, color: lime, borderColor: ink } : { borderColor: "#1f2a2433" }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="self-start p-8 lg:sticky lg:top-36" style={{ background: ink, color: "#e9ece4" }} aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-white/60">Orientačně vč. materiálu a DPH</p>
        <p className="mt-3 text-4xl font-extrabold tabular-nums" style={{ color: lime }}>
          {czk(price[0])} až {czk(price[1])}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          {rates[type].label}, {m2} m², {levels.find((l) => l.id === level)!.label.toLowerCase()}. Ceny jsou smyšlené, na vašem webu budou vaše.
        </p>
        <button type="button" onClick={() => onSend({ type, m2, level })} className={`${btn} mt-6 w-full`} style={{ background: lime, color: ink }}>
          Poslat poptávku s výpočtem
        </button>
      </aside>
    </section>
  );
}

function Kontakt({ calc }: { calc: { type: RateKey; m2: number; level: string } | null }) {
  const submit = useDemoSubmit();
  const [file, setFile] = useState<string | null>(null);
  const field = "mt-1.5 h-12 w-full border-2 border-black/15 bg-white px-3 text-base focus:border-[#1f2a24] focus:outline-none";
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Nezávazná poptávka</h1>
        <p className="mt-3 text-black/70">Ozveme se do druhého pracovního dne a domluvíme obhlídku. Fotka stávajícího stavu nám hodně pomůže.</p>
        <a href="#tel" onClick={(e) => e.preventDefault()} className={`${btn} mt-8`} style={{ background: ink, color: lime }}>
          <Phone size={18} aria-hidden="true" /> Raději zavolat
        </a>
      </div>
      <form
        className="grid gap-4 bg-white p-6 sm:grid-cols-2 sm:p-8"
        onSubmit={(e) => { e.preventDefault(); submit("Poptávka rekonstrukce"); }}
      >
        <label className="text-sm font-bold">Jméno<input required className={field} autoComplete="off" /></label>
        <label className="text-sm font-bold">Telefon<input required type="tel" className={field} autoComplete="off" /></label>
        <label className="text-sm font-bold sm:col-span-2">Co potřebujete
          <textarea
            rows={4}
            className={`${field} h-auto py-2`}
            defaultValue={calc ? `${rates[calc.type].label}, ${calc.m2} m², materiály: ${levels.find((l) => l.id === calc.level)!.label.toLowerCase()}.` : ""}
          />
        </label>
        <label className="flex min-h-14 cursor-pointer items-center gap-3 border-2 border-dashed border-black/20 px-4 text-sm font-bold sm:col-span-2">
          <Camera size={20} aria-hidden="true" />
          {file ?? "Přiložit fotku z telefonu"}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
        </label>
        <button type="submit" className={`${btn} sm:col-span-2`} style={{ background: ink, color: lime }}>Odeslat poptávku</button>
      </form>
    </section>
  );
}
