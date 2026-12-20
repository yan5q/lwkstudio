import { useState, type ReactNode } from "react";
import "@fontsource-variable/fraunces";
import { Check, Scissors, Sparkles } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoSubmit } from "./hooks";

const plum = "#5b2a3a";
const serif = { fontFamily: "'Fraunces Variable', serif" };
const lengths = ["krátké", "polodlouhé", "dlouhé"] as const;
type Len = (typeof lengths)[number];
const menu: { id: string; name: string; min: number; prices: [number, number, number] }[] = [
  { id: "strih", name: "Dámský střih a foukaná", min: 60, prices: [690, 790, 890] },
  { id: "barva", name: "Barvení a střih", min: 120, prices: [1490, 1790, 2090] },
  { id: "melir", name: "Melír nebo balayage", min: 180, prices: [2190, 2690, 3290] },
  { id: "panske", name: "Pánský střih", min: 30, prices: [450, 450, 450] },
  { id: "uces", name: "Společenský účes", min: 60, prices: [890, 1090, 1290] },
];
const staff = [
  { id: "kdokoli", name: "Kdokoli", note: "nejbližší volný termín" },
  { id: "jana", name: "Jana", note: "barvy a balayage" },
  { id: "lucie", name: "Lucie", note: "střihy a účesy" },
  { id: "misa", name: "Míša", note: "pánské i dámské" },
];

export default function Salon() {
  const submit = useDemoSubmit();
  const [len, setLen] = useState<Len>("polodlouhé");
  const [svc, setSvc] = useState<string | null>(null);
  const [who, setWho] = useState("kdokoli");
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const li = lengths.indexOf(len);
  const days = Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }).filter((d) => d.getDay() !== 0);
  const slots = ["9:00", "10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];
  const free = (s: string) => (day * 3 + s.charCodeAt(0) + s.length + who.length) % 3 !== 0;
  const chosen = menu.find((m) => m.id === svc);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const field = "mt-1.5 h-12 w-full rounded-full border border-[#5b2a3a]/25 bg-white px-4 text-base focus:border-[#5b2a3a] focus:outline-none";

  return (
    <div className="min-h-screen bg-[#f8f1ee] text-[#2d1a20]">
      <header className="sticky top-11 z-50 bg-[#f8f1ee]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <p className="text-2xl italic" style={{ ...serif, color: plum }}>Zrcadlo</p>
          <nav aria-label="Menu ukázky" className="flex items-center gap-1 text-sm">
            <button type="button" onClick={() => go("cenik")} className="hidden h-10 px-3 sm:block">Ceník</button>
            <button type="button" onClick={() => go("rezervace")} className="h-10 rounded-full px-5 font-medium text-white" style={{ background: plum }}>Objednat se</button>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <h1 className="text-5xl leading-[1.02] sm:text-7xl" style={serif}>Vlasy, které <em style={{ color: plum }}>vydrží</em> i po umytí doma</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[#2d1a20]/70">Kadeřnictví pro dámy i pány v Olomouci. Objednáte se online ve dne i v noci, bez volání.</p>
          <button type="button" onClick={() => go("rezervace")} className="mt-8 h-12 rounded-full px-7 font-medium text-white" style={{ background: plum }}>Vybrat termín</button>
        </div>
        <div className="grid grid-cols-5 gap-3">
          <PhotoSlot icon={Scissors} label="Salon" className="col-span-3 aspect-[3/4] rounded-[2rem]" tone="#ead7d0" ink="#5b2a3a44" />
          <PhotoSlot icon={Sparkles} label="Balayage" className="col-span-2 mt-16 aspect-[3/5] rounded-[2rem]" tone="#e2c6bd" ink="#5b2a3a44" />
        </div>
      </section>

      <section id="cenik" className="scroll-mt-28 border-y border-[#5b2a3a]/15 bg-white/50">
        <div className="mx-auto max-w-4xl px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl" style={serif}>Ceník</h2>
            <div className="inline-flex rounded-full border border-[#5b2a3a]/20 bg-white p-1" role="group" aria-label="Délka vlasů">
              {lengths.map((l) => (
                <button key={l} type="button" aria-pressed={len === l} onClick={() => setLen(l)} className="h-9 rounded-full px-4 text-sm" style={len === l ? { background: plum, color: "white" } : {}}>{l}</button>
              ))}
            </div>
          </div>
          <ul className="mt-8">
            {menu.map((m) => (
              <li key={m.id} className="flex items-baseline gap-3 border-b border-[#5b2a3a]/10 py-4">
                <span className="text-lg">{m.name}</span>
                <span className="text-sm text-[#2d1a20]/50">{m.min} min</span>
                <span className="flex-1" />
                <span className="text-lg tabular-nums">{czk(m.prices[li])}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="rezervace" className="mx-auto max-w-4xl scroll-mt-28 px-5 py-16">
        <h2 className="text-4xl" style={serif}>Online rezervace</h2>
        <form className="mt-8 space-y-10" onSubmit={(e) => { e.preventDefault(); if (slot) submit("Rezervace termínu"); }}>
          <Step n={1} title="Služba">
            <div className="grid gap-2 sm:grid-cols-2">
              {menu.map((m) => (
                <button key={m.id} type="button" aria-pressed={svc === m.id} onClick={() => setSvc(m.id)} className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-4 text-left ${svc === m.id ? "border-[#5b2a3a] bg-white ring-1 ring-[#5b2a3a]" : "border-[#5b2a3a]/15 bg-white/60"}`}>
                  <span>{m.name}</span>
                  <span className="text-sm tabular-nums text-[#2d1a20]/60">{czk(m.prices[li])}</span>
                </button>
              ))}
            </div>
          </Step>
          <Step n={2} title="Kadeřnice">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {staff.map((s) => (
                <button key={s.id} type="button" aria-pressed={who === s.id} onClick={() => { setWho(s.id); setSlot(null); }} className={`rounded-2xl border p-3 text-left ${who === s.id ? "border-[#5b2a3a] bg-white ring-1 ring-[#5b2a3a]" : "border-[#5b2a3a]/15 bg-white/60"}`}>
                  <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#ead7d0] text-sm font-medium" style={{ color: plum }} aria-hidden="true">{s.name[0]}</span>
                  <span className="block font-medium">{s.name}</span>
                  <span className="block text-xs text-[#2d1a20]/60">{s.note}</span>
                </button>
              ))}
            </div>
          </Step>
          <Step n={3} title="Termín">
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Den">
              {days.map((d, i) => (
                <button key={d.toISOString()} type="button" aria-pressed={day === i} onClick={() => { setDay(i); setSlot(null); }} className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border text-sm" style={day === i ? { background: plum, color: "white", borderColor: plum } : { borderColor: "#5b2a3a26" }}>
                  <span className="text-xs opacity-70">{d.toLocaleDateString("cs-CZ", { weekday: "short" })}</span>
                  <span className="text-lg font-medium">{d.getDate()}.</span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {slots.filter(free).map((s) => (
                <button key={s} type="button" aria-pressed={slot === s} onClick={() => setSlot(s)} className="h-11 rounded-full border px-5 text-sm tabular-nums" style={slot === s ? { background: plum, color: "white", borderColor: plum } : { borderColor: "#5b2a3a40" }}>{s}</button>
              ))}
            </div>
          </Step>
          <Step n={4} title="Kontakt">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">Jméno<input required className={field} autoComplete="off" /></label>
              <label className="text-sm">Telefon<input required type="tel" className={field} autoComplete="off" /></label>
            </div>
          </Step>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5">
            <p className="text-sm" aria-live="polite">
              {chosen && slot ? (
                <><Check size={15} className="mr-1 inline" style={{ color: plum }} aria-hidden="true" />{chosen.name}, {days[day].toLocaleDateString("cs-CZ", { weekday: "long", day: "numeric", month: "numeric" })} v {slot}, {czk(chosen.prices[li])}</>
              ) : "Vyberte službu a čas."}
            </p>
            <button type="submit" disabled={!chosen || !slot} className="h-12 rounded-full px-7 font-medium text-white disabled:opacity-40" style={{ background: plum }}>Rezervovat</button>
          </div>
        </form>
      </section>

      <footer className="border-t border-[#5b2a3a]/15 py-10 text-center text-sm text-[#2d1a20]/60">
        <p className="text-xl italic" style={{ ...serif, color: plum }}>Zrcadlo</p>
        <p className="mt-2">Horní náměstí 3, Olomouc · Po až Pá 9 až 19, So 9 až 13</p>
      </footer>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 flex items-center gap-3 text-lg font-medium">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#5b2a3a]/30 text-sm" style={{ color: plum }}>{n}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
