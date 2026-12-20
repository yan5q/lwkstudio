import { useState, type ReactNode } from "react";
import "@fontsource-variable/fraunces";
import { Beer, CalendarDays, Clock, Leaf, MapPin, Minus, Plus, UtensilsCrossed } from "lucide-react";
import { PhotoSlot } from "./shared";
import { useDemoPage, useDemoSubmit } from "./hooks";

type Page = "uvod" | "menu" | "listek" | "rezervace";
const rust = "#7a2e12";
const cream = "#f3ead8";
const serif = { fontFamily: "'Fraunces Variable', serif" };

const days = ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek"];
const daily: Record<string, { soup: string; mains: [string, number][] }> = {
  Pondělí: { soup: "Hovězí vývar s nudlemi", mains: [["Svíčková na smetaně, houskový knedlík", 189], ["Smažený sýr, vařené brambory, tatarka", 169], ["Čočkový salát s pečenou dýní", 159]] },
  Úterý: { soup: "Bramboračka s hříbky", mains: [["Vepřo knedlo zelo", 179], ["Kuřecí řízek, bramborový salát", 175], ["Rizoto s hráškem a parmazánem", 165]] },
  Středa: { soup: "Gulášová polévka", mains: [["Hovězí guláš, cibule, knedlík", 185], ["Pečené kuře, rýže", 169], ["Halušky se zelím a uzeným tofu", 159]] },
  Čtvrtek: { soup: "Česnečka se sýrem", mains: [["Pečená vepřová krkovice, špenát, bramborový knedlík", 189], ["Rybí filé, šťouchané brambory", 195], ["Bramboráky se zakysanou smetanou", 155]] },
  Pátek: { soup: "Kulajda", mains: [["Plněné papriky, rajská omáčka", 179], ["Burger z hovězího, hranolky", 219], ["Smažený květák, vařené brambory", 159]] },
};

const listek: { cat: string; name: string; desc: string; price: number; veg?: boolean }[] = [
  { cat: "K pivu", name: "Nakládaný hermelín", desc: "S cibulí a feferonkou, chléb", price: 99, veg: true },
  { cat: "K pivu", name: "Utopenci", desc: "Domácí, s cibulí a chlebem", price: 89 },
  { cat: "K pivu", name: "Topinky s česnekem", desc: "Tři kusy, žitný chléb", price: 69, veg: true },
  { cat: "Hlavní jídla", name: "Pečené vepřové koleno", desc: "Křen, hořčice, chléb. Na objednání den předem", price: 349 },
  { cat: "Hlavní jídla", name: "Hovězí líčka na červeném víně", desc: "Bramborové pyré, glazovaná karotka", price: 289 },
  { cat: "Hlavní jídla", name: "Grilovaný hermelín", desc: "Brusinky, bylinkový salát", price: 199, veg: true },
  { cat: "Dezerty", name: "Lívance s povidly", desc: "Tvaroh a zakysaná smetana", price: 109, veg: true },
  { cat: "Dezerty", name: "Jablečný závin", desc: "Vanilková zmrzlina", price: 99, veg: true },
  { cat: "Pivo", name: "Světlý ležák 12°", desc: "Z tanku, 0,5 l", price: 62, veg: true },
  { cat: "Pivo", name: "Polotmavá 13°", desc: "Host z malého pivovaru, 0,4 l", price: 69, veg: true },
];
const cats = ["K pivu", "Hlavní jídla", "Dezerty", "Pivo"];

const nav: { id: Page; label: string }[] = [
  { id: "uvod", label: "Pivnice" },
  { id: "menu", label: "Polední menu" },
  { id: "listek", label: "Lístek" },
  { id: "rezervace", label: "Rezervace" },
];

export default function Gastro() {
  const [page, go] = useDemoPage<Page>("uvod");
  return (
    <div className="min-h-screen text-[#2a1a12]" style={{ background: cream }}>
      <header className="sticky top-11 z-50 border-b border-[#7a2e12]/20" style={{ background: cream }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-5 py-3">
          <button type="button" onClick={() => go("uvod")} className="text-2xl font-semibold italic" style={{ ...serif, color: rust }}>
            Na Mlýnku
          </button>
          <nav aria-label="Menu ukázky" className="-mx-2 flex overflow-x-auto">
            {nav.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => go(n.id)}
                aria-current={page === n.id ? "page" : undefined}
                className={`h-11 whitespace-nowrap px-3 text-[15px] ${page === n.id ? "font-semibold underline decoration-[#7a2e12] decoration-2 underline-offset-[10px]" : "text-[#2a1a12]/70 hover:text-[#2a1a12]"}`}
              >
                {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {page === "uvod" && (
        <>
          <section className="mx-auto max-w-5xl px-5 pb-12 pt-14 text-center sm:pt-20">
            <p className="text-sm tracking-[0.2em]" style={{ color: rust }}>POCTIVÁ KUCHYNĚ A PIVO Z TANKU</p>
            <h1 className="mx-auto mt-5 max-w-3xl text-5xl font-medium leading-[1.05] sm:text-7xl" style={serif}>
              Hospoda, kam se chodí <em style={{ color: rust }}>na jedno</em> a zůstane se na večeři
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#2a1a12]/75">
              Polední menu každý všední den od 11 hodin, večer lístek a dvě piva na čepu. Rezervaci stolu vyřídíte tady za půl minuty.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => go("menu")} className="inline-flex h-12 items-center gap-2 rounded-full px-6 font-medium text-white" style={{ background: rust }}>
                <UtensilsCrossed size={17} aria-hidden="true" /> Dnešní menu
              </button>
              <button type="button" onClick={() => go("rezervace")} className="inline-flex h-12 items-center gap-2 rounded-full border-2 px-6 font-medium" style={{ borderColor: rust, color: rust }}>
                <CalendarDays size={17} aria-hidden="true" /> Rezervovat stůl
              </button>
            </div>
          </section>
          <div className="mx-auto grid max-w-5xl grid-cols-3 gap-3 px-5">
            <PhotoSlot icon={Beer} label="Výčep" className="aspect-[3/4] rounded-t-full" tone="#e2cfae" ink="#7a2e1255" />
            <PhotoSlot icon={UtensilsCrossed} label="Svíčková" className="mt-10 aspect-[3/4] rounded-t-full" tone="#d9bf98" ink="#7a2e1255" />
            <PhotoSlot icon={MapPin} label="Zahrádka" className="aspect-[3/4] rounded-t-full" tone="#e2cfae" ink="#7a2e1255" />
          </div>
          <section className="mx-auto mt-14 grid max-w-5xl gap-6 px-5 sm:grid-cols-3">
            <Info icon={Clock} title="Otevřeno">
              Po až Čt 11 až 23<br />Pá a So 11 až 24<br />Ne 11 až 21
            </Info>
            <Info icon={MapPin} title="Kde nás najdete">
              Mlýnská 12, Kamenice<br />Parkování za domem
            </Info>
            <Info icon={Beer} title="Na čepu">
              Světlý ležák 12°<br />Každý týden jiný host
            </Info>
          </section>
        </>
      )}

      {page === "menu" && <DailyMenu />}
      {page === "listek" && <Listek />}
      {page === "rezervace" && <Rezervace />}

      <footer className="mt-16 border-t border-[#7a2e12]/20 py-10 text-center text-sm text-[#2a1a12]/70">
        <p className="text-xl italic" style={{ ...serif, color: rust }}>Na Mlýnku</p>
        <p className="mt-2">Mlýnská 12, Kamenice · +420 123 456 789</p>
      </footer>
    </div>
  );
}

function Info({ icon: Icon, title, children }: { icon: typeof Clock; title: string; children: ReactNode }) {
  return (
    <div className="border-t-2 pt-4" style={{ borderColor: rust }}>
      <Icon size={20} strokeWidth={1.5} style={{ color: rust }} aria-hidden="true" />
      <h2 className="mt-2 text-xl font-medium" style={serif}>{title}</h2>
      <p className="mt-1 leading-relaxed text-[#2a1a12]/75">{children}</p>
    </div>
  );
}

function DailyMenu() {
  const today = new Date().getDay();
  const [day, setDay] = useState(days[today >= 1 && today <= 5 ? today - 1 : 0]);
  const m = daily[day];
  return (
    <section className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-center text-5xl font-medium" style={serif}>Polední menu</h1>
      <p className="mt-3 text-center text-[#2a1a12]/70">Po až Pá 11 až 14:30. Majitel ho mění sám z telefonu, každé ráno za minutu.</p>
      <div className="mt-8 flex justify-center gap-1 overflow-x-auto" role="tablist" aria-label="Den v týdnu">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={day === d}
            onClick={() => setDay(d)}
            className="h-11 shrink-0 rounded-full px-4 text-sm font-medium"
            style={day === d ? { background: rust, color: "white" } : {}}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="mt-10 rounded-sm border border-[#7a2e12]/25 bg-[#fbf6ec] p-6 sm:p-10" role="tabpanel">
        <p className="text-sm tracking-[0.15em]" style={{ color: rust }}>POLÉVKA</p>
        <div className="mt-2 flex items-baseline gap-3">
          <p className="text-xl" style={serif}>{m.soup}</p>
          <span className="flex-1 border-b border-dotted border-[#2a1a12]/30" />
          <p className="tabular-nums">45 Kč</p>
        </div>
        <p className="mt-8 text-sm tracking-[0.15em]" style={{ color: rust }}>HLAVNÍ JÍDLA</p>
        <ol className="mt-2 space-y-4">
          {m.mains.map(([name, price], i) => (
            <li key={name} className="flex items-baseline gap-3">
              <span className="text-sm text-[#2a1a12]/50">{i + 1}.</span>
              <p className="text-xl" style={serif}>{name}</p>
              <span className="flex-1 border-b border-dotted border-[#2a1a12]/30" />
              <p className="tabular-nums">{price} Kč</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Listek() {
  const [veg, setVeg] = useState(false);
  return (
    <section className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-center text-5xl font-medium" style={serif}>Stálý lístek</h1>
      <label className="mx-auto mt-6 flex w-fit cursor-pointer items-center gap-3 rounded-full border border-[#7a2e12]/30 px-4 py-2.5 text-sm">
        <input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} className="h-4 w-4 accent-[#7a2e12]" />
        <Leaf size={16} aria-hidden="true" style={{ color: "#4b6b2f" }} /> Jen bez masa
      </label>
      {cats.map((c) => {
        const items = listek.filter((i) => i.cat === c && (!veg || i.veg));
        if (!items.length) return null;
        return (
          <div key={c} className="mt-12">
            <h2 className="text-center text-sm tracking-[0.2em]" style={{ color: rust }}>{c.toUpperCase()}</h2>
            <ul className="mt-5 space-y-5">
              {items.map((i) => (
                <li key={i.name}>
                  <div className="flex items-baseline gap-3">
                    <p className="text-xl" style={serif}>{i.name}</p>
                    {i.veg && <Leaf size={14} aria-label="bez masa" style={{ color: "#4b6b2f" }} />}
                    <span className="flex-1 border-b border-dotted border-[#2a1a12]/30" />
                    <p className="tabular-nums">{i.price} Kč</p>
                  </div>
                  <p className="text-sm text-[#2a1a12]/65">{i.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

function Rezervace() {
  const submit = useDemoSubmit();
  const [people, setPeople] = useState(2);
  const [time, setTime] = useState<string | null>(null);
  const times = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
  const full = new Set(["18:30", "19:00"]);
  const [tomorrow] = useState(() => new Date(Date.now() + 864e5).toISOString().slice(0, 10));
  const field = "mt-1.5 h-12 w-full rounded-md border border-[#7a2e12]/30 bg-[#fbf6ec] px-3 text-base focus:border-[#7a2e12] focus:outline-none";
  return (
    <section className="mx-auto max-w-xl px-5 py-14">
      <h1 className="text-center text-5xl font-medium" style={serif}>Rezervace stolu</h1>
      <p className="mt-3 text-center text-[#2a1a12]/70">Potvrzení přijde e-mailem a hospodský vidí rezervaci v přehledu na telefonu.</p>
      <form
        className="mt-10 space-y-6"
        onSubmit={(e) => { e.preventDefault(); if (time) submit(`Rezervace na ${time} pro ${people} ${people < 5 ? "osoby" : "osob"}`); }}
      >
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm font-medium">Datum<input type="date" required defaultValue={tomorrow} min={tomorrow} className={field} /></label>
          <div className="text-sm font-medium">
            Počet osob
            <div className="mt-1.5 flex h-12 items-center justify-between rounded-md border border-[#7a2e12]/30 bg-[#fbf6ec]">
              <button type="button" onClick={() => setPeople(Math.max(1, people - 1))} className="flex h-12 w-12 items-center justify-center" aria-label="Méně osob"><Minus size={16} /></button>
              <span className="text-lg tabular-nums" aria-live="polite">{people}</span>
              <button type="button" onClick={() => setPeople(Math.min(20, people + 1))} className="flex h-12 w-12 items-center justify-center" aria-label="Více osob"><Plus size={16} /></button>
            </div>
          </div>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">Čas</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {times.map((t) => (
              <button
                key={t}
                type="button"
                disabled={full.has(t)}
                aria-pressed={time === t}
                onClick={() => setTime(t)}
                className="h-11 rounded-md border text-sm tabular-nums disabled:cursor-not-allowed disabled:line-through disabled:opacity-40"
                style={time === t ? { background: rust, color: "white", borderColor: rust } : { borderColor: "#7a2e1240" }}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#2a1a12]/60">Přeškrtnuté časy jsou už obsazené.</p>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Jméno<input required className={field} autoComplete="off" /></label>
          <label className="text-sm font-medium">Telefon<input required type="tel" className={field} autoComplete="off" /></label>
        </div>
        <button type="submit" disabled={!time} className="h-12 w-full rounded-full font-medium text-white disabled:opacity-50" style={{ background: rust }}>
          {time ? `Rezervovat na ${time}` : "Vyberte čas"}
        </button>
      </form>
    </section>
  );
}
