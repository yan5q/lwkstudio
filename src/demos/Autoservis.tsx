import { useState } from "react";
import "@fontsource-variable/archivo";
import { Check, ChevronLeft, Cog, Disc3, Droplets, Gauge, Snowflake, Wrench } from "lucide-react";
import { czk, useDemoPage, useDemoSubmit } from "./hooks";

type Page = "uvod" | "objednat" | "dily";
const orange = "#ff5b1f";
const font = { fontFamily: "'Archivo Variable', sans-serif" };
const services = [
  { id: "olej", icon: Droplets, name: "Výměna oleje a filtrů", price: 1490, time: "45 min" },
  { id: "stk", icon: Gauge, name: "Příprava a STK", price: 1890, time: "2 h" },
  { id: "brzdy", icon: Disc3, name: "Brzdy, destičky a kotouče", price: 2400, time: "2 h" },
  { id: "klima", icon: Snowflake, name: "Plnění a čištění klimatizace", price: 1290, time: "1 h" },
  { id: "pneu", icon: Cog, name: "Přezutí pneu a vyvážení", price: 790, time: "40 min" },
  { id: "diag", icon: Wrench, name: "Diagnostika závady", price: 690, time: "30 min" },
];
const card = "rounded-lg border border-white/10 bg-white/[0.03]";
const field = "mt-1.5 h-12 w-full rounded-md border border-white/15 bg-[#1a1d21] px-3 text-base text-white focus:border-[#ff5b1f] focus:outline-none";

export default function Autoservis() {
  const [page, go] = useDemoPage<Page>("uvod");
  const [preset, setPreset] = useState<string | null>(null);
  return (
    <div className="min-h-screen bg-[#111316] text-[#e8e9eb]" style={font}>
      <header className="sticky top-11 z-50 border-b border-white/10 bg-[#111316]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <button type="button" onClick={() => go("uvod")} className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="flex h-8 w-8 -skew-x-12 items-center justify-center" style={{ background: orange }}><Wrench size={16} className="skew-x-12 text-black" aria-hidden="true" /></span>
            PÍSTEK<span className="font-medium text-white/50">autoservis</span>
          </button>
          <nav aria-label="Menu ukázky" className="flex gap-1 text-sm font-semibold">
            <button type="button" onClick={() => go("dily")} className={`h-10 px-3 ${page === "dily" ? "text-white" : "text-white/60 hover:text-white"}`}>Díly</button>
            <button type="button" onClick={() => { setPreset(null); go("objednat"); }} className="h-10 rounded-md px-4 text-black" style={{ background: orange }}>Objednat</button>
          </nav>
        </div>
      </header>

      {page === "uvod" && (
        <>
          <section className="mx-auto max-w-6xl px-5 pb-14 pt-16">
            <p className="text-sm font-semibold" style={{ color: orange }}>Kolín · všechny značky · Po až Pá 7 až 18</p>
            <h1 className="mt-4 max-w-4xl text-5xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] sm:text-7xl" style={{ fontStretch: "80%" }}>
              Servis bez čekání na telefonu
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/70">Vyberte úkon a volný termín online. Potvrzení vám přijde SMS a den předem připomínka.</p>
            <button type="button" onClick={() => { setPreset(null); go("objednat"); }} className="mt-8 h-14 rounded-md px-8 text-base font-bold text-black" style={{ background: orange }}>
              Objednat se do servisu
            </button>
          </section>
          <section className="mx-auto max-w-6xl px-5">
            <h2 className="text-2xl font-bold">Ceník běžných úkonů</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => { setPreset(s.id); go("objednat"); }} className={`${card} group flex w-full items-start gap-4 p-5 text-left hover:border-[#ff5b1f]/60`}>
                    <s.icon size={24} strokeWidth={1.5} style={{ color: orange }} aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block font-semibold">{s.name}</span>
                      <span className="mt-1 block text-sm text-white/60">od {czk(s.price)} · {s.time}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-white/50">Ceny práce bez materiálu, smyšlené pro ukázku.</p>
          </section>
          <section className="mx-auto mt-16 max-w-6xl px-5">
            <div className={`${card} grid gap-6 p-8 sm:grid-cols-[1.5fr_1fr] sm:items-center`}>
              <div>
                <h2 className="text-2xl font-bold">Sháníte díl?</h2>
                <p className="mt-2 text-white/70">Napište vůz a co potřebujete. Ozveme se s cenou a termínem dodání, obvykle do druhého dne.</p>
              </div>
              <button type="button" onClick={() => go("dily")} className="h-12 rounded-md border-2 font-bold sm:justify-self-end sm:px-8" style={{ borderColor: orange, color: orange }}>Poptat díl</button>
            </div>
          </section>
        </>
      )}
      {page === "objednat" && <Booking preset={preset} />}
      {page === "dily" && <Parts />}

      <footer className="mt-20 border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-10 text-sm text-white/50">
          <p className="font-bold text-white">PÍSTEK autoservis</p>
          <p>Průmyslová 4, Kolín · +420 123 456 789</p>
        </div>
      </footer>
    </div>
  );
}

function Booking({ preset }: { preset: string | null }) {
  const submit = useDemoSubmit();
  const [step, setStep] = useState(preset ? 1 : 0);
  const [picked, setPicked] = useState<string[]>(preset ? [preset] : []);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const days = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  }).filter((d) => d.getDay() !== 0 && d.getDay() !== 6);
  const slots = ["7:30", "9:00", "10:30", "13:00", "14:30", "16:00"];
  const taken = (d: number, s: string) => (d * 7 + s.length * 3 + parseInt(s)) % 4 === 0;
  const total = services.filter((s) => picked.includes(s.id)).reduce((a, s) => a + s.price, 0);
  const steps = ["Úkon", "Vůz", "Termín", "Kontakt"];
  const next = "h-12 rounded-md px-8 font-bold text-black disabled:opacity-40";

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl font-extrabold uppercase tracking-tight" style={{ fontStretch: "80%" }}>Objednání do servisu</h1>
      <ol className="mt-6 flex gap-2" aria-label="Kroky">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <div className="h-1 rounded-full" style={{ background: i <= step ? orange : "#ffffff22" }} />
            <p className={`mt-2 text-xs font-semibold ${i === step ? "text-white" : "text-white/50"}`} aria-current={i === step ? "step" : undefined}>{s}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        {step === 0 && (
          <fieldset>
            <legend className="text-lg font-bold">Co potřebujete? Můžete vybrat víc.</legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {services.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <button key={s.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])} className={`${card} flex min-h-16 items-center gap-3 px-4 text-left ${on ? "border-[#ff5b1f]" : ""}`}>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border ${on ? "border-[#ff5b1f] bg-[#ff5b1f] text-black" : "border-white/30"}`}>{on && <Check size={14} strokeWidth={3} />}</span>
                    <span className="flex-1 text-sm font-semibold">{s.name}</span>
                    <span className="text-sm text-white/60">{czk(s.price)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Značka a model<input className={field} placeholder="např. Škoda Octavia" autoComplete="off" /></label>
            <label className="text-sm font-semibold">Rok výroby<input className={field} inputMode="numeric" placeholder="2018" autoComplete="off" /></label>
            <label className="text-sm font-semibold">SPZ<input className={`${field} uppercase`} placeholder="1AB 2345" autoComplete="off" /></label>
            <label className="text-sm font-semibold">Najeto km<input className={field} inputMode="numeric" autoComplete="off" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Popis závady (nepovinné)<textarea rows={3} className={`${field} h-auto py-2`} /></label>
          </div>
        )}
        {step === 2 && (
          <div>
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Den">
              {days.map((d, i) => (
                <button key={d.toISOString()} type="button" aria-pressed={day === i} onClick={() => { setDay(i); setTime(null); }} className={`${card} min-w-20 shrink-0 px-3 py-3 text-center ${day === i ? "border-[#ff5b1f] bg-[#ff5b1f]/10" : ""}`}>
                  <span className="block text-xs uppercase text-white/60">{d.toLocaleDateString("cs-CZ", { weekday: "short" })}</span>
                  <span className="block text-lg font-bold">{d.getDate()}. {d.getMonth() + 1}.</span>
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {slots.map((s) => (
                <button key={s} type="button" disabled={taken(day, s)} aria-pressed={time === s} onClick={() => setTime(s)} className={`h-12 rounded-md border text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-30 disabled:line-through ${time === s ? "border-[#ff5b1f] bg-[#ff5b1f] text-black" : "border-white/15"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Jméno<input required className={field} autoComplete="off" /></label>
            <label className="text-sm font-semibold">Telefon<input required type="tel" className={field} autoComplete="off" /></label>
            <div className={`${card} p-5 sm:col-span-2`}>
              <p className="text-sm text-white/60">Shrnutí</p>
              <p className="mt-1 font-semibold">{services.filter((s) => picked.includes(s.id)).map((s) => s.name).join(", ")}</p>
              <p className="mt-1 text-white/80">{days[day]?.toLocaleDateString("cs-CZ", { weekday: "long", day: "numeric", month: "numeric" })} v {time}</p>
              <p className="mt-3 text-xl font-bold">od {czk(total)}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(step - 1)} className="inline-flex h-12 items-center gap-1 text-white/70 hover:text-white"><ChevronLeft size={18} aria-hidden="true" /> Zpět</button>
        ) : <span />}
        {step < 3 ? (
          <button type="button" disabled={(step === 0 && !picked.length) || (step === 2 && !time)} onClick={() => setStep(step + 1)} className={next} style={{ background: orange }}>Pokračovat</button>
        ) : (
          <button type="button" onClick={() => submit("Objednávka do servisu")} className={next} style={{ background: orange }}>Potvrdit termín</button>
        )}
      </div>
    </section>
  );
}

function Parts() {
  const submit = useDemoSubmit();
  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl font-extrabold uppercase tracking-tight" style={{ fontStretch: "80%" }}>Poptávka dílu</h1>
      <p className="mt-3 text-white/70">S VIN kódem najdeme přesně ten správný díl. Najdete ho v technickém průkazu.</p>
      <form className="mt-8 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); submit("Poptávka dílu"); }}>
        <label className="text-sm font-semibold">Značka
          <select className={field} defaultValue="">
            <option value="" disabled>Vyberte</option>
            {["Škoda", "Volkswagen", "Ford", "Hyundai", "Toyota", "Renault", "Jiná"].map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Model a motor<input className={field} placeholder="Fabia 1.0 TSI" autoComplete="off" /></label>
        <label className="text-sm font-semibold sm:col-span-2">VIN (nepovinné)<input className={`${field} font-mono uppercase`} maxLength={17} placeholder="17 znaků" autoComplete="off" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Jaký díl sháníte<textarea required rows={3} className={`${field} h-auto py-2`} placeholder="Přední brzdové destičky a kotouče" /></label>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">Kvalita</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Originál", "Kvalitní náhrada", "Co nejlevněji"].map((q, i) => (
              <label key={q} className={`${card} flex h-11 cursor-pointer items-center gap-2 px-4 text-sm has-[:checked]:border-[#ff5b1f]`}>
                <input type="radio" name="q" defaultChecked={i === 1} className="accent-[#ff5b1f]" /> {q}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm font-semibold">Telefon nebo e-mail<input required className={field} autoComplete="off" /></label>
        <button type="submit" className="h-12 self-end rounded-md font-bold text-black" style={{ background: orange }}>Poslat poptávku</button>
      </form>
    </section>
  );
}
