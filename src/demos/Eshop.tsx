import { useState } from "react";
import { ArrowLeft, Coffee, Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoPage, useDemoSubmit } from "./hooks";

type Page = "obchod" | "detail" | "pokladna";
interface Product {
  id: string;
  name: string;
  origin: string;
  notes: string;
  taste: "ovocná" | "čokoládová" | "vyvážená";
  brew: ("espresso" | "filtr")[];
  price: number;
  tone: string;
}
const products: Product[] = [
  { id: "etiopie", name: "Etiopie Guji", origin: "Etiopie, 2 100 m n. m.", notes: "Borůvka, jasmín, citrusy", taste: "ovocná", brew: ["filtr"], price: 329, tone: "#e9d6c3" },
  { id: "kolumbie", name: "Kolumbie Huila", origin: "Kolumbie, 1 750 m n. m.", notes: "Karamel, červené jablko", taste: "vyvážená", brew: ["espresso", "filtr"], price: 289, tone: "#dcc7ae" },
  { id: "brazilie", name: "Brazílie Cerrado", origin: "Brazílie, 1 100 m n. m.", notes: "Mléčná čokoláda, lískový oříšek", taste: "čokoládová", brew: ["espresso"], price: 249, tone: "#cdb393" },
  { id: "kena", name: "Keňa Nyeri", origin: "Keňa, 1 800 m n. m.", notes: "Černý rybíz, rajče, grapefruit", taste: "ovocná", brew: ["filtr"], price: 359, tone: "#e5cdb8" },
  { id: "guatemala", name: "Guatemala Huehue", origin: "Guatemala, 1 600 m n. m.", notes: "Kakao, sušená švestka", taste: "čokoládová", brew: ["espresso", "filtr"], price: 299, tone: "#d4bc9f" },
  { id: "smes", name: "Ranní směs", origin: "Brazílie a Kolumbie", notes: "Čokoláda, ořech, jemná kyselost", taste: "vyvážená", brew: ["espresso"], price: 229, tone: "#c8ad8d" },
];
const sizes = [
  { id: "250", label: "250 g", k: 1 },
  { id: "1000", label: "1 kg", k: 3.6 },
];
const FREE_SHIP = 1000;
const dark = "#2b1d14";

interface Line { id: string; size: string; grind: string; qty: number }

export default function Eshop() {
  const [page, go] = useDemoPage<Page>("obchod");
  const [current, setCurrent] = useState<Product>(products[0]);
  const [cart, setCart] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);

  const linePrice = (l: Line) => Math.round(products.find((p) => p.id === l.id)!.price * sizes.find((s) => s.id === l.size)!.k) * l.qty;
  const total = cart.reduce((s, l) => s + linePrice(l), 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const add = (l: Omit<Line, "qty">) => {
    setCart((c) => {
      const i = c.findIndex((x) => x.id === l.id && x.size === l.size && x.grind === l.grind);
      if (i < 0) return [...c, { ...l, qty: 1 }];
      return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
    });
    setOpen(true);
  };
  const setQty = (i: number, q: number) => setCart((c) => (q <= 0 ? c.filter((_, j) => j !== i) : c.map((x, j) => (j === i ? { ...x, qty: q } : x))));

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#2b1d14]">
      <div className="bg-[#2b1d14] py-2 text-center text-[13px] text-[#efe4d6]">Pražíme každé úterý a čtvrtek. Doprava zdarma od {czk(FREE_SHIP)}.</div>
      <header className="sticky top-11 z-50 border-b border-black/10 bg-[#faf7f2]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <button type="button" onClick={() => go("obchod")} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Coffee size={20} strokeWidth={1.75} aria-hidden="true" /> kopec
            <span className="font-normal text-black/50">pražírna</span>
          </button>
          <button type="button" onClick={() => setOpen(true)} className="relative inline-flex h-11 items-center gap-2 rounded-full border border-black/15 px-4 text-sm font-medium">
            <ShoppingBag size={17} strokeWidth={1.75} aria-hidden="true" /> Košík
            {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2b1d14] px-1.5 text-xs text-white">{count}</span>}
          </button>
        </div>
      </header>

      {page === "obchod" && <Shop onOpen={(p) => { setCurrent(p); go("detail"); }} />}
      {page === "detail" && <Detail p={current} onBack={() => go("obchod")} onAdd={add} />}
      {page === "pokladna" && <Checkout total={total} count={count} onBack={() => go("obchod")} />}

      {open && (
        <div className="fixed inset-0 z-[65] flex justify-end bg-black/30" onClick={() => setOpen(false)}>
          <aside role="dialog" aria-modal="true" aria-label="Košík" className="flex h-full w-full max-w-md flex-col bg-[#faf7f2]" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-16 items-center justify-between border-b border-black/10 px-5">
              <p className="text-lg font-semibold">Košík</p>
              <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center" aria-label="Zavřít košík"><X size={20} /></button>
            </div>
            <div className="border-b border-black/10 px-5 py-4 text-sm">
              {total >= FREE_SHIP ? (
                <p className="flex items-center gap-2 font-medium text-[#3d6b35]"><Truck size={16} aria-hidden="true" /> Máte dopravu zdarma</p>
              ) : (
                <p>Do dopravy zdarma zbývá <strong>{czk(FREE_SHIP - total)}</strong></p>
              )}
              <div className="mt-2 h-1.5 rounded-full bg-black/10"><div className="h-full rounded-full bg-[#2b1d14] transition-[width]" style={{ width: `${Math.min(100, (total / FREE_SHIP) * 100)}%` }} /></div>
            </div>
            <ul className="flex-1 overflow-y-auto px-5">
              {cart.length === 0 && <li className="py-10 text-center text-black/60">Košík je zatím prázdný.</li>}
              {cart.map((l, i) => {
                const p = products.find((x) => x.id === l.id)!;
                return (
                  <li key={`${l.id}${l.size}${l.grind}`} className="flex gap-4 border-b border-black/10 py-4">
                    <PhotoSlot icon={Coffee} label="" className="h-20 w-16 shrink-0 rounded" tone={p.tone} ink="#2b1d1444" />
                    <div className="flex-1">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-sm text-black/60">{sizes.find((s) => s.id === l.size)!.label}, {l.grind}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-black/15">
                          <button type="button" onClick={() => setQty(i, l.qty - 1)} className="flex h-9 w-9 items-center justify-center" aria-label="Ubrat"><Minus size={14} /></button>
                          <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                          <button type="button" onClick={() => setQty(i, l.qty + 1)} className="flex h-9 w-9 items-center justify-center" aria-label="Přidat"><Plus size={14} /></button>
                        </div>
                        <p className="font-medium tabular-nums">{czk(linePrice(l))}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-black/10 p-5">
              <p className="flex justify-between text-lg font-semibold"><span>Celkem</span><span className="tabular-nums">{czk(total)}</span></p>
              <button
                type="button"
                disabled={!count}
                onClick={() => { setOpen(false); go("pokladna"); }}
                className="mt-4 h-12 w-full rounded-full font-medium text-white disabled:opacity-40"
                style={{ background: dark }}
              >
                K pokladně
              </button>
            </div>
          </aside>
        </div>
      )}

      <footer className="mt-16 border-t border-black/10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-10 text-sm text-black/60">
          <p>Pražírna Kopec · info@kopec.example</p>
          <p>Doprava Zásilkovnou nebo osobní odběr v pražírně</p>
        </div>
      </footer>
    </div>
  );
}

function Shop({ onOpen }: { onOpen: (p: Product) => void }) {
  const [taste, setTaste] = useState<string>("vše");
  const [brew, setBrew] = useState<string>("vše");
  const list = products.filter((p) => (taste === "vše" || p.taste === taste) && (brew === "vše" || p.brew.includes(brew as "espresso")));
  const chip = (active: boolean) =>
    `h-10 rounded-full border px-4 text-sm ${active ? "border-[#2b1d14] bg-[#2b1d14] text-white" : "border-black/15 hover:border-black/40"}`;
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-12">
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.02em] sm:text-6xl">Výběrová káva, čerstvě upražená v malých várkách</h1>
      </section>
      <div className="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-3 px-5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Chuť">
          <span className="mr-1 text-sm text-black/60">Chuť</span>
          {["vše", "ovocná", "vyvážená", "čokoládová"].map((t) => (
            <button key={t} type="button" aria-pressed={taste === t} onClick={() => setTaste(t)} className={chip(taste === t)}>{t}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Příprava">
          <span className="mr-1 text-sm text-black/60">Příprava</span>
          {["vše", "espresso", "filtr"].map((t) => (
            <button key={t} type="button" aria-pressed={brew === t} onClick={() => setBrew(t)} className={chip(brew === t)}>{t}</button>
          ))}
        </div>
      </div>
      <ul className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-x-5 gap-y-10 px-5 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p)} className="group block w-full text-left">
              <PhotoSlot icon={Coffee} label={p.origin.split(",")[0]} className="aspect-square rounded-lg transition-transform group-hover:-translate-y-1" tone={p.tone} ink="#2b1d1440" />
              <p className="mt-3 font-medium sm:text-lg">{p.name}</p>
              <p className="text-sm text-black/60">{p.notes}</p>
              <p className="mt-1 font-medium tabular-nums">od {czk(p.price)}</p>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="col-span-full py-10 text-black/60">Takovou kombinaci teď nemáme. Zkuste jiný filtr.</li>}
      </ul>
    </>
  );
}

function Detail({ p, onBack, onAdd }: { p: Product; onBack: () => void; onAdd: (l: Omit<Line, "qty">) => void }) {
  const [size, setSize] = useState("250");
  const [grind, setGrind] = useState("zrnková");
  const price = Math.round(p.price * sizes.find((s) => s.id === size)!.k);
  const opt = (active: boolean) => `h-11 rounded-lg border px-4 text-sm ${active ? "border-[#2b1d14] ring-1 ring-[#2b1d14]" : "border-black/15"}`;
  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-1.5 text-sm text-black/60 hover:text-black">
        <ArrowLeft size={16} aria-hidden="true" /> Všechny kávy
      </button>
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <PhotoSlot icon={Coffee} label={p.name} className="aspect-square rounded-xl" tone={p.tone} ink="#2b1d1440" />
        <div>
          <p className="text-sm text-black/60">{p.origin}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight">{p.name}</h1>
          <p className="mt-3 text-lg">{p.notes}</p>
          <p className="mt-6 text-3xl font-semibold tabular-nums">{czk(price)}</p>
          <fieldset className="mt-6">
            <legend className="text-sm font-medium">Balení</legend>
            <div className="mt-2 flex gap-2">
              {sizes.map((s) => <button key={s.id} type="button" aria-pressed={size === s.id} onClick={() => setSize(s.id)} className={opt(size === s.id)}>{s.label}</button>)}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="text-sm font-medium">Mletí</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {["zrnková", "na espresso", "na filtr", "na french press"].map((g) => (
                <button key={g} type="button" aria-pressed={grind === g} onClick={() => setGrind(g)} className={opt(grind === g)}>{g}</button>
              ))}
            </div>
          </fieldset>
          <button type="button" onClick={() => onAdd({ id: p.id, size, grind })} className="mt-8 h-12 w-full rounded-full font-medium text-white sm:w-auto sm:px-10" style={{ background: dark }}>
            Přidat do košíku
          </button>
          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-black/10 pt-6 text-sm">
            <div><dt className="text-black/60">Vhodné pro</dt><dd className="mt-1 font-medium">{p.brew.join(", ")}</dd></div>
            <div><dt className="text-black/60">Chuť</dt><dd className="mt-1 font-medium">{p.taste}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Checkout({ total, count, onBack }: { total: number; count: number; onBack: () => void }) {
  const submit = useDemoSubmit();
  const [ship, setShip] = useState("zasilkovna");
  const shipping = total >= FREE_SHIP || ship === "odber" ? 0 : ship === "zasilkovna" ? 79 : 129;
  const field = "mt-1.5 h-12 w-full rounded-lg border border-black/15 bg-white px-3 text-base focus:border-[#2b1d14] focus:outline-none";
  return (
    <section className="mx-auto max-w-5xl px-5 py-8">
      <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-1.5 text-sm text-black/60 hover:text-black">
        <ArrowLeft size={16} aria-hidden="true" /> Zpět do obchodu
      </button>
      <h1 className="mt-2 text-3xl font-semibold">Pokladna</h1>
      <form className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]" onSubmit={(e) => { e.preventDefault(); submit("Objednávka"); }}>
        <div className="space-y-8">
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-medium">Kontakt a adresa</legend>
            <label className="text-sm">Jméno a příjmení<input required className={field} autoComplete="off" /></label>
            <label className="text-sm">E-mail<input required type="email" className={field} autoComplete="off" /></label>
            <label className="text-sm sm:col-span-2">Ulice a číslo<input className={field} autoComplete="off" /></label>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-medium">Doprava</legend>
            {[
              { id: "zasilkovna", label: "Zásilkovna, výdejní místo", price: 79 },
              { id: "kuryr", label: "Kurýr až domů", price: 129 },
              { id: "odber", label: "Osobní odběr v pražírně", price: 0 },
            ].map((o) => (
              <label key={o.id} className={`mb-2 flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-4 ${ship === o.id ? "border-[#2b1d14] ring-1 ring-[#2b1d14]" : "border-black/15"}`}>
                <input type="radio" name="ship" checked={ship === o.id} onChange={() => setShip(o.id)} className="accent-[#2b1d14]" />
                <span className="flex-1">{o.label}</span>
                <span className="tabular-nums text-black/70">{o.price === 0 || total >= FREE_SHIP ? "zdarma" : czk(o.price)}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <aside className="h-fit rounded-xl bg-white p-6">
          <p className="font-medium">Souhrn</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Zboží ({count} ks)</dt><dd className="tabular-nums">{czk(total)}</dd></div>
            <div className="flex justify-between"><dt>Doprava</dt><dd className="tabular-nums">{shipping ? czk(shipping) : "zdarma"}</dd></div>
            <div className="flex justify-between border-t border-black/10 pt-3 text-lg font-semibold"><dt>Celkem</dt><dd className="tabular-nums">{czk(total + shipping)}</dd></div>
          </dl>
          <button type="submit" className="mt-6 h-12 w-full rounded-full font-medium text-white" style={{ background: dark }}>Objednat a zaplatit</button>
          <p className="mt-3 text-xs text-black/50">Na skutečném e-shopu tady bude platební brána.</p>
        </aside>
      </form>
    </section>
  );
}
