import { useMemo, useState } from "react";
import "@fontsource-variable/fraunces";
import { ArrowLeft, BedDouble, Building2, Home, MapPin, Maximize, Trees } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoPage, useDemoSubmit } from "./hooks";

type Page = "nabidka" | "detail" | "prodavam";
const serif = { fontFamily: "'Fraunces Variable', serif" };
interface Listing { id: number; title: string; place: string; deal: "Prodej" | "Pronájem"; layout: string; m2: number; price: number; kind: "byt" | "dům"; tone: string; text: string }
const listings: Listing[] = [
  { id: 1, title: "Světlý byt s lodžií", place: "Praha 7, Letná", deal: "Prodej", layout: "3+kk", m2: 78, price: 9450000, kind: "byt", tone: "#e4ddd2", text: "Byt po rekonstrukci ve třetím patře cihlového domu, lodžie do vnitrobloku, sklep. Pět minut pěšky na Letenskou pláň." },
  { id: 2, title: "Rodinný dům se zahradou", place: "Úvaly", deal: "Prodej", layout: "5+1", m2: 164, price: 12900000, kind: "dům", tone: "#d9d6c8", text: "Dům z roku 2015 na pozemku 820 m², garáž, tepelné čerpadlo. Vlakem 20 minut na Masarykovo nádraží." },
  { id: 3, title: "Garsoniéra u metra", place: "Praha 4, Pankrác", deal: "Pronájem", layout: "1+kk", m2: 29, price: 15900, kind: "byt", tone: "#e8e2da", text: "Kompletně zařízená garsoniéra s kuchyňskou linkou a pračkou. Dvě minuty na metro C." },
  { id: 4, title: "Rodinný byt v novostavbě", place: "Praha 9, Vysočany", deal: "Prodej", layout: "4+kk", m2: 102, price: 11200000, kind: "byt", tone: "#dfd9cf", text: "Novostavba z roku 2022, dvě koupelny, terasa 14 m², parkovací stání v ceně." },
  { id: 5, title: "Byt s výhledem na řeku", place: "Praha 5, Smíchov", deal: "Pronájem", layout: "2+kk", m2: 58, price: 27500, kind: "byt", tone: "#e6e0d5", text: "Byt v sedmém patře s výhledem na Vltavu, recepce v domě, k dispozici od března." },
  { id: 6, title: "Chalupa k rekonstrukci", place: "Sázava", deal: "Prodej", layout: "3+1", m2: 96, price: 3890000, kind: "dům", tone: "#d6d2c3", text: "Roubená chalupa na klidném místě u lesa, pozemek 1 200 m², studna, elektřina." },
];

export default function Reality() {
  const [page, go] = useDemoPage<Page>("nabidka");
  const [current, setCurrent] = useState(listings[0]);
  return (
    <div className="min-h-screen bg-[#f7f4ef] text-[#1b1b1b]">
      <header className="sticky top-11 z-50 border-b border-black/10 bg-[#f7f4ef]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <button type="button" onClick={() => go("nabidka")} className="text-left">
            <span className="block text-xl leading-none" style={serif}>Tereza Holá</span>
            <span className="text-xs tracking-[0.18em] text-black/50">REALITNÍ MAKLÉŘKA</span>
          </button>
          <nav aria-label="Menu ukázky" className="flex gap-1 text-sm">
            <button type="button" onClick={() => go("nabidka")} aria-current={page !== "prodavam" ? "page" : undefined} className={`h-10 px-3 ${page !== "prodavam" ? "font-medium" : "text-black/60"}`}>Nabídka</button>
            <button type="button" onClick={() => go("prodavam")} className="h-10 rounded-full bg-[#1b1b1b] px-4 font-medium text-white">Chci prodat</button>
          </nav>
        </div>
      </header>
      {page === "nabidka" && <Nabidka onOpen={(l) => { setCurrent(l); go("detail"); }} />}
      {page === "detail" && <Detail l={current} onBack={() => go("nabidka")} />}
      {page === "prodavam" && <Prodavam />}
      <footer className="mt-20 border-t border-black/10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-10 text-sm text-black/60">
          <p style={serif} className="text-lg text-black">Tereza Holá</p>
          <p>+420 123 456 789 · tereza@hola.example</p>
        </div>
      </footer>
    </div>
  );
}

function Nabidka({ onOpen }: { onOpen: (l: Listing) => void }) {
  const [deal, setDeal] = useState<"vše" | "Prodej" | "Pronájem">("vše");
  const [kind, setKind] = useState<"vše" | "byt" | "dům">("vše");
  const [sort, setSort] = useState("nejnovější");
  const list = useMemo(() => {
    const l = listings.filter((x) => (deal === "vše" || x.deal === deal) && (kind === "vše" || x.kind === kind));
    if (sort === "nejlevnější") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "nejdražší") return [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [deal, kind, sort]);
  const sel = "h-11 rounded-full border border-black/15 bg-white px-4 text-sm";
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-end gap-8 px-5 py-14 lg:grid-cols-[1.4fr_1fr]">
        <h1 className="text-5xl leading-[1.05] sm:text-6xl" style={serif}>Domovy v Praze a okolí, které prodávám osobně</h1>
        <p className="text-lg leading-relaxed text-black/70">Každou nemovitost jsem viděla, nafotila a znám její historii. Ptejte se klidně na cokoli.</p>
      </section>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5">
        <label className="sr-only" htmlFor="deal">Typ nabídky</label>
        <select id="deal" className={sel} value={deal} onChange={(e) => setDeal(e.target.value as "vše")}>
          <option value="vše">Prodej i pronájem</option><option>Prodej</option><option>Pronájem</option>
        </select>
        <label className="sr-only" htmlFor="kind">Typ nemovitosti</label>
        <select id="kind" className={sel} value={kind} onChange={(e) => setKind(e.target.value as "vše")}>
          <option value="vše">Byty i domy</option><option value="byt">Byty</option><option value="dům">Domy</option>
        </select>
        <label className="sr-only" htmlFor="sort">Řazení</label>
        <select id="sort" className={sel} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option>nejnovější</option><option>nejlevnější</option><option>nejdražší</option>
        </select>
        <p className="ml-auto text-sm text-black/60" aria-live="polite">{list.length} nemovitostí</p>
      </div>
      <ul className="mx-auto mt-8 grid max-w-6xl gap-x-6 gap-y-12 px-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onOpen(l)} className="group block w-full text-left">
              <div className="relative">
                <PhotoSlot icon={l.kind === "dům" ? Home : Building2} label={l.place} className="aspect-[4/3]" tone={l.tone} ink="#1b1b1b33" />
                <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium">{l.deal}</span>
              </div>
              <h2 className="mt-4 text-2xl group-hover:underline group-hover:underline-offset-4" style={serif}>{l.title}</h2>
              <p className="mt-1 text-sm text-black/60">{l.place} · {l.layout} · {l.m2} m²</p>
              <p className="mt-2 font-medium tabular-nums">{czk(l.price)}{l.deal === "Pronájem" ? " měsíčně" : ""}</p>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Detail({ l, onBack }: { l: Listing; onBack: () => void }) {
  const submit = useDemoSubmit();
  const [photo, setPhoto] = useState(0);
  const photos = [
    { icon: l.kind === "dům" ? Home : Building2, label: "Obývací pokoj" },
    { icon: BedDouble, label: "Ložnice" },
    { icon: Trees, label: l.kind === "dům" ? "Zahrada" : "Výhled z lodžie" },
    { icon: MapPin, label: "Okolí" },
  ];
  const P = photos[photo];
  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-1.5 text-sm text-black/60 hover:text-black"><ArrowLeft size={16} aria-hidden="true" /> Zpět na nabídku</button>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <PhotoSlot icon={P.icon} label={P.label} className="aspect-[16/10]" tone={l.tone} ink="#1b1b1b33" />
          <div className="mt-3 grid grid-cols-4 gap-3">
            {photos.map((p, i) => (
              <button key={p.label} type="button" onClick={() => setPhoto(i)} aria-label={`Fotka: ${p.label}`} aria-pressed={photo === i} className={`${photo === i ? "ring-2 ring-[#1b1b1b] ring-offset-2 ring-offset-[#f7f4ef]" : "opacity-70 hover:opacity-100"}`}>
                <PhotoSlot icon={p.icon} label="" className="aspect-[4/3]" tone={l.tone} ink="#1b1b1b33" />
              </button>
            ))}
          </div>
          <h1 className="mt-10 text-4xl sm:text-5xl" style={serif}>{l.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-black/60"><MapPin size={16} aria-hidden="true" /> {l.place}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-black/75">{l.text}</p>
          <dl className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-black/10 pt-6">
            <div><dt className="text-sm text-black/60">Dispozice</dt><dd className="mt-1 text-lg font-medium">{l.layout}</dd></div>
            <div><dt className="flex items-center gap-1 text-sm text-black/60"><Maximize size={13} aria-hidden="true" /> Plocha</dt><dd className="mt-1 text-lg font-medium">{l.m2} m²</dd></div>
            <div><dt className="text-sm text-black/60">Typ</dt><dd className="mt-1 text-lg font-medium">{l.deal}</dd></div>
          </dl>
        </div>
        <aside className="h-fit border border-black/10 bg-white p-6 lg:sticky lg:top-32">
          <p className="text-3xl font-medium tabular-nums" style={serif}>{czk(l.price)}</p>
          <p className="text-sm text-black/60">{l.deal === "Pronájem" ? "měsíčně, plus energie" : "včetně provize"}</p>
          <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); submit("Žádost o prohlídku"); }}>
            <input required placeholder="Jméno" aria-label="Jméno" className="h-12 w-full border border-black/15 px-3 text-base" autoComplete="off" />
            <input required type="tel" placeholder="Telefon" aria-label="Telefon" className="h-12 w-full border border-black/15 px-3 text-base" autoComplete="off" />
            <button type="submit" className="h-12 w-full bg-[#1b1b1b] font-medium text-white">Domluvit prohlídku</button>
          </form>
        </aside>
      </div>
    </section>
  );
}

function Prodavam() {
  const submit = useDemoSubmit();
  const [kind, setKind] = useState("byt");
  const [m2, setM2] = useState(70);
  const [area, setArea] = useState("praha-centrum");
  const perM2: Record<string, number> = { "praha-centrum": 145000, "praha-okraj": 112000, okoli: 78000 };
  const mid = perM2[area] * m2 * (kind === "dům" ? 0.85 : 1);
  const r = (n: number) => Math.round(n / 50000) * 50000;
  const field = "mt-1.5 h-12 w-full border border-black/15 bg-white px-3 text-base";
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-2">
      <div>
        <h1 className="text-5xl leading-[1.05]" style={serif}>Za kolik prodáte?</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-black/70">Hrubý odhad z cen, za které se v okolí opravdu prodávalo. Přesnou cenu vám řeknu po prohlídce, zdarma.</p>
        <div className="mt-8 space-y-5">
          <label className="block text-sm font-medium">Nemovitost
            <select className={field} value={kind} onChange={(e) => setKind(e.target.value)}><option value="byt">Byt</option><option value="dům">Dům</option></select>
          </label>
          <label className="block text-sm font-medium">Lokalita
            <select className={field} value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="praha-centrum">Praha, širší centrum</option>
              <option value="praha-okraj">Praha, okrajové části</option>
              <option value="okoli">Okolí Prahy</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            <span className="flex justify-between">Užitná plocha <span>{m2} m²</span></span>
            <input type="range" min={20} max={250} value={m2} onChange={(e) => setM2(+e.target.value)} className="mt-3 w-full accent-[#1b1b1b]" />
          </label>
        </div>
      </div>
      <div className="h-fit bg-[#1b1b1b] p-8 text-white" aria-live="polite">
        <p className="text-sm text-white/60">Orientační prodejní cena</p>
        <p className="mt-2 text-4xl tabular-nums" style={serif}>{czk(r(mid * 0.92))}<br />až {czk(r(mid * 1.08))}</p>
        <p className="mt-3 text-sm text-white/60">Čísla v ukázce jsou smyšlená.</p>
        <form className="mt-8 space-y-3" onSubmit={(e) => { e.preventDefault(); submit("Žádost o odhad ceny"); }}>
          <input required placeholder="Jméno" aria-label="Jméno" className="h-12 w-full bg-white/10 px-3 text-base placeholder:text-white/50" autoComplete="off" />
          <input required type="tel" placeholder="Telefon" aria-label="Telefon" className="h-12 w-full bg-white/10 px-3 text-base placeholder:text-white/50" autoComplete="off" />
          <button type="submit" className="h-12 w-full bg-white font-medium text-[#1b1b1b]">Chci přesný odhad zdarma</button>
        </form>
      </div>
    </section>
  );
}
