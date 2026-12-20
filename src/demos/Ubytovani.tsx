import { useMemo, useState } from "react";
import "@fontsource-variable/fraunces";
import { Bath, BedDouble, Bike, ChevronLeft, ChevronRight, Flame, Mountain, Users, Wifi } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoSubmit } from "./hooks";

const green = "#24402f";
const serif = { fontFamily: "'Fraunces Variable', serif" };
const rooms = [
  { id: "smrk", name: "Pokoj Smrk", beds: 2, price: 1600, gear: ["Manželská postel", "Vlastní koupelna", "Výhled na les"], icon: BedDouble },
  { id: "jedle", name: "Rodinný pokoj Jedle", beds: 4, price: 2400, gear: ["Postel a palanda", "Vlastní koupelna", "Dětská postýlka"], icon: Users },
  { id: "podkrovi", name: "Podkrovní apartmán", beds: 5, price: 3200, gear: ["Dvě ložnice", "Kuchyňka", "Krbová kamna"], icon: Flame },
];
const MONTHS = ["leden", "únor", "březen", "duben", "květen", "červen", "červenec", "srpen", "září", "říjen", "listopad", "prosinec"];

const dayKey = (d: Date) => d.toISOString().slice(0, 10);
// a deterministic pattern of booked nights so the calendar looks lived in
const booked = (d: Date, room: string) => {
  const n = Math.floor(d.getTime() / 864e5) + room.length * 5;
  return n % 9 < 3;
};

export default function Ubytovani() {
  const submit = useDemoSubmit();
  const [room, setRoom] = useState(rooms[0].id);
  const [offset, setOffset] = useState(0);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const r = rooms.find((x) => x.id === room)!;

  const month = useMemo(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12);
    const pad = (first.getDay() + 6) % 7;
    const len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = Array(pad).fill(null);
    for (let i = 1; i <= len; i++) cells.push(new Date(first.getFullYear(), first.getMonth(), i, 12));
    return { first, cells };
  }, [offset]);

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const nights = from && to ? Math.round((to.getTime() - from.getTime()) / 864e5) : 0;
  const rangeFree = (a: Date, b: Date) => {
    for (let t = a.getTime(); t < b.getTime(); t += 864e5) if (booked(new Date(t), room)) return false;
    return true;
  };
  const pick = (d: Date) => {
    if (d < today || booked(d, room) && !(from && !to && d > from)) return;
    if (!from || to || d <= from) { setFrom(d); setTo(null); return; }
    if (rangeFree(from, d)) setTo(d);
    else { setFrom(d); setTo(null); }
  };
  const total = nights * r.price + (nights > 0 && nights < 3 ? 500 : 0);

  return (
    <div className="min-h-screen bg-[#f2f4ef] text-[#1c2a21]">
      <header className="sticky top-11 z-50 border-b border-[#24402f]/15 bg-[#f2f4ef]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <p className="flex items-center gap-2 text-xl" style={serif}><Mountain size={20} style={{ color: green }} aria-hidden="true" /> Pod Smrkem</p>
          <button type="button" onClick={() => document.getElementById("rezervace")?.scrollIntoView({ behavior: "smooth" })} className="h-10 rounded-md px-4 text-sm font-medium text-white" style={{ background: green }}>Volné termíny</button>
        </div>
      </header>

      <section className="relative">
        <PhotoSlot icon={Mountain} label="Chalupa v zimě, pohled od lesa" className="h-[56vh] min-h-96" tone="#c5d0c2" ink="#24402f88" quiet />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent">
          <div className="mx-auto max-w-6xl px-5 pb-10 pt-24 text-white">
            <h1 className="max-w-3xl text-5xl leading-[1.05] sm:text-7xl" style={serif}>Chalupa na kraji lesa v Jizerských horách</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">Tři pokoje, společná jídelna s kamny a běžkařská stopa hned za plotem. Při přímé rezervaci snídaně zdarma.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-4xl" style={serif}>Pokoje</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {rooms.map((x) => (
            <li key={x.id} className="overflow-hidden rounded-xl bg-white">
              <PhotoSlot icon={x.icon} label={x.name} className="aspect-[4/3]" tone="#d6ddd2" ink="#24402f44" />
              <div className="p-5">
                <h3 className="text-2xl" style={serif}>{x.name}</h3>
                <p className="mt-1 text-sm text-black/60">až {x.beds} osoby · od {czk(x.price)} za noc</p>
                <ul className="mt-4 space-y-1.5 text-sm">{x.gear.map((g) => <li key={g}>{g}</li>)}</ul>
                <button type="button" onClick={() => { setRoom(x.id); setFrom(null); setTo(null); document.getElementById("rezervace")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-5 h-11 w-full rounded-md border text-sm font-medium" style={{ borderColor: green, color: green }}>Zobrazit volné termíny</button>
              </div>
            </li>
          ))}
        </ul>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-black/70">
          {[[Wifi, "Wi-Fi v celém domě"], [Bath, "Sauna za příplatek"], [Bike, "Úschovna kol a lyží"]].map(([I, t]) => {
            const Icon = I as typeof Wifi;
            return <li key={t as string} className="flex items-center gap-2"><Icon size={16} style={{ color: green }} aria-hidden="true" /> {t as string}</li>;
          })}
        </ul>
      </section>

      <section id="rezervace" className="scroll-mt-28 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-4xl" style={serif}>Kalendář obsazenosti</h2>
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Pokoj">
              {rooms.map((x) => (
                <button key={x.id} type="button" aria-pressed={room === x.id} onClick={() => { setRoom(x.id); setFrom(null); setTo(null); }} className="h-10 rounded-full border px-4 text-sm" style={room === x.id ? { background: green, color: "white", borderColor: green } : { borderColor: "#24402f33" }}>{x.name}</button>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-[#24402f]/15 p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <button type="button" disabled={offset === 0} onClick={() => setOffset(offset - 1)} className="flex h-11 w-11 items-center justify-center rounded-md disabled:opacity-30" aria-label="Předchozí měsíc"><ChevronLeft size={18} /></button>
                <p className="text-lg capitalize" style={serif}>{MONTHS[month.first.getMonth()]} {month.first.getFullYear()}</p>
                <button type="button" disabled={offset >= 11} onClick={() => setOffset(offset + 1)} className="flex h-11 w-11 items-center justify-center rounded-md disabled:opacity-30" aria-label="Další měsíc"><ChevronRight size={18} /></button>
              </div>
              <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-black/50">{["Po", "Út", "St", "Čt", "Pá", "So", "Ne"].map((d) => <span key={d}>{d}</span>)}</div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {month.cells.map((d, i) => {
                  if (!d) return <span key={`e${i}`} />;
                  const past = d < today;
                  const taken = booked(d, room);
                  const inRange = from && to && d >= from && d <= to;
                  const edge = (from && dayKey(d) === dayKey(from)) || (to && dayKey(d) === dayKey(to));
                  return (
                    <button
                      key={dayKey(d)}
                      type="button"
                      disabled={past}
                      onClick={() => pick(d)}
                      aria-label={`${d.getDate()}. ${MONTHS[d.getMonth()]}${taken ? ", obsazeno" : ", volno"}`}
                      className={`aspect-square rounded-md text-sm tabular-nums ${past ? "text-black/20" : taken ? "bg-[#ecebe6] text-black/35 line-through" : "hover:bg-[#24402f]/10"}`}
                      style={edge ? { background: green, color: "white" } : inRange ? { background: "#24402f22" } : {}}
                    >
                      {d.getDate()}
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 flex gap-5 text-xs text-black/60">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-black/20" /> volno</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#ecebe6]" /> obsazeno</span>
              </p>
            </div>
          </div>
          <aside className="h-fit rounded-xl p-6 text-white lg:sticky lg:top-32" style={{ background: green }} aria-live="polite">
            <p className="text-sm text-white/70">{r.name}</p>
            {from && to ? (
              <>
                <p className="mt-2 text-2xl" style={serif}>{from.getDate()}. {from.getMonth() + 1}. až {to.getDate()}. {to.getMonth() + 1}.</p>
                <dl className="mt-5 space-y-2 text-sm">
                  <div className="flex justify-between"><dt>{nights} {nights === 1 ? "noc" : nights < 5 ? "noci" : "nocí"} × {czk(r.price)}</dt><dd>{czk(nights * r.price)}</dd></div>
                  {nights < 3 && <div className="flex justify-between"><dt>Příplatek za krátký pobyt</dt><dd>{czk(500)}</dd></div>}
                  <div className="flex justify-between"><dt>Snídaně při přímé rezervaci</dt><dd>zdarma</dd></div>
                  <div className="flex justify-between border-t border-white/20 pt-3 text-lg font-medium"><dt>Celkem</dt><dd>{czk(total)}</dd></div>
                </dl>
                <form className="mt-6 space-y-2" onSubmit={(e) => { e.preventDefault(); submit("Rezervace pobytu"); }}>
                  <input required placeholder="Jméno" aria-label="Jméno" className="h-12 w-full rounded-md bg-white/10 px-3 text-base placeholder:text-white/50" autoComplete="off" />
                  <input required type="email" placeholder="E-mail" aria-label="E-mail" className="h-12 w-full rounded-md bg-white/10 px-3 text-base placeholder:text-white/50" autoComplete="off" />
                  <button type="submit" className="h-12 w-full rounded-md bg-white font-medium" style={{ color: green }}>Poslat rezervaci</button>
                </form>
              </>
            ) : (
              <p className="mt-2 text-2xl leading-snug" style={serif}>{from ? "Teď vyberte den odjezdu" : "V kalendáři vyberte den příjezdu"}</p>
            )}
          </aside>
        </div>
      </section>

      <footer className="py-10 text-center text-sm text-black/60">
        <p className="text-lg" style={serif}>Chalupa Pod Smrkem</p>
        <p className="mt-1">Jizerské hory · +420 123 456 789 · pobyt@podsmrkem.example</p>
      </footer>
    </div>
  );
}
