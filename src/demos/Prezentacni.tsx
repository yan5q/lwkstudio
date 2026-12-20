import { useState } from "react";
import { Calculator, Check, FileText, Plus, Receipt, Users } from "lucide-react";
import { PhotoSlot } from "./shared";
import { czk, useDemoSubmit } from "./hooks";

const navy = "#1d3b6e";
const plans = {
  osvc: [
    { name: "Daňová evidence", price: 1200, unit: "měsíčně", items: ["Do 30 dokladů měsíčně", "Daňové přiznání", "Přehledy pro ČSSZ a pojišťovnu"] },
    { name: "Evidence s DPH", price: 2400, unit: "měsíčně", items: ["Do 60 dokladů měsíčně", "Přiznání k DPH a kontrolní hlášení", "Komunikace s finančním úřadem"], best: true },
    { name: "Jen přiznání", price: 3500, unit: "jednorázově", items: ["Přiznání k dani z příjmů", "Kontrola výdajů", "Podání elektronicky"] },
  ],
  firma: [
    { name: "Účetnictví s.r.o.", price: 3900, unit: "měsíčně", items: ["Do 50 dokladů měsíčně", "Účetní závěrka", "Přiznání k dani z příjmů PO"] },
    { name: "S.r.o. s DPH a mzdami", price: 6900, unit: "měsíčně", items: ["Do 100 dokladů měsíčně", "Mzdy do 5 zaměstnanců", "DPH, kontrolní hlášení, souhrnné hlášení"], best: true },
    { name: "Mzdy samostatně", price: 350, unit: "za zaměstnance", items: ["Výplatní pásky", "Přehledy pro úřady", "Roční zúčtování"] },
  ],
};
const faq = [
  { q: "Jak vám budu předávat doklady?", a: "Nahrajete je do sdílené složky nebo vyfotíte telefonem. Papíry si můžeme i jednou měsíčně vyzvednout." },
  { q: "Můžu přejít uprostřed roku?", a: "Ano. Převezmeme rozpracované účetnictví a dořešíme i komunikaci s předchozí účetní." },
  { q: "Zastupujete nás i na finančním úřadě?", a: "Na základě plné moci jednáme s finančním úřadem, správou sociálního zabezpečení i pojišťovnou." },
];

export default function Prezentacni() {
  const submit = useDemoSubmit();
  const [who, setWho] = useState<"osvc" | "firma">("osvc");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const scroll = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const field = "mt-1.5 h-12 w-full rounded-md border border-[#1d3b6e]/20 bg-white px-3 text-base focus:border-[#1d3b6e] focus:outline-none";

  return (
    <div className="min-h-screen bg-white text-[#14223b]">
      <header className="sticky top-11 z-50 border-b border-[#1d3b6e]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <p className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-full text-white" style={{ background: navy }}>
              <span className="block h-0.5 w-4 bg-white" aria-hidden="true" />
            </span>
            Rovnováha
          </p>
          <nav aria-label="Menu ukázky" className="flex items-center gap-1 text-sm">
            {[["sluzby", "Služby"], ["cenik", "Ceník"], ["otazky", "Otázky"]].map(([id, l]) => (
              <button key={id} type="button" onClick={() => scroll(id)} className="hidden h-10 px-3 text-[#14223b]/70 hover:text-[#14223b] sm:block">{l}</button>
            ))}
            <button type="button" onClick={() => scroll("kontakt")} className="h-10 rounded-md px-4 font-medium text-white" style={{ background: navy }}>Kontakt</button>
          </nav>
        </div>
      </header>

      <section className="bg-[#eef1f6]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-6xl">Účetnictví, na které nemusíte myslet</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#14223b]/70">
              Vedeme účetnictví a daně pro živnostníky a malé firmy v Brně. Doklady pošlete fotkou, termíny hlídáme za vás.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => scroll("cenik")} className="h-12 rounded-md px-6 font-medium text-white" style={{ background: navy }}>Podívat se na ceník</button>
              <button type="button" onClick={() => scroll("kontakt")} className="h-12 rounded-md border border-[#1d3b6e]/25 bg-white px-6 font-medium">Nezávazně napsat</button>
            </div>
          </div>
          <PhotoSlot icon={Users} label="Fotka týmu v kanceláři" className="aspect-[4/3] rounded-2xl" tone="#cfd8e6" ink="#1d3b6e55" />
        </div>
      </section>

      <section id="sluzby" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-20">
        <h2 className="text-3xl font-semibold tracking-tight">S čím pomáháme</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            { icon: FileText, t: "Účetnictví a evidence", d: "Daňová evidence pro OSVČ i podvojné účetnictví pro s.r.o., včetně závěrky." },
            { icon: Receipt, t: "Daně a DPH", d: "Přiznání, kontrolní hlášení a hlídání termínů. Upozorníme vás dřív než úřad." },
            { icon: Calculator, t: "Mzdy", d: "Výplatní pásky, odvody a přehledy pro malé týmy. Nástupy i výstupy." },
          ].map((s) => (
            <div key={s.t}>
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eef1f6]" style={{ color: navy }}><s.icon size={20} aria-hidden="true" /></span>
              <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 leading-relaxed text-[#14223b]/70">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="cenik" className="scroll-mt-28 bg-[#eef1f6]">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-3xl font-semibold tracking-tight">Ceník</h2>
            <div className="inline-flex rounded-lg bg-white p-1" role="tablist" aria-label="Typ klienta">
              {([["osvc", "Živnostníci"], ["firma", "Firmy s.r.o."]] as const).map(([id, l]) => (
                <button key={id} type="button" role="tab" aria-selected={who === id} onClick={() => setWho(id)} className="h-10 rounded-md px-4 text-sm font-medium" style={who === id ? { background: navy, color: "white" } : {}}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-3" role="tabpanel">
            {plans[who].map((p) => (
              <li key={p.name} className={`rounded-xl bg-white p-7 ${p.best ? "ring-2 ring-[#1d3b6e]" : ""}`}>
                {p.best && <p className="mb-3 text-xs font-semibold" style={{ color: navy }}>Nejčastější volba</p>}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-3"><span className="text-3xl font-semibold tabular-nums">{czk(p.price)}</span> <span className="text-sm text-[#14223b]/60">{p.unit}</span></p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {p.items.map((i) => <li key={i} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0" style={{ color: navy }} aria-hidden="true" />{i}</li>)}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-[#14223b]/60">Ceny bez DPH. Na vašem webu si je upravíte sami v administraci.</p>
        </div>
      </section>

      <section id="otazky" className="mx-auto grid max-w-6xl scroll-mt-28 gap-10 px-5 py-20 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-3xl font-semibold tracking-tight">Časté otázky</h2>
        <ul className="border-b border-[#1d3b6e]/15">
          {faq.map((f, i) => (
            <li key={f.q} className="border-t border-[#1d3b6e]/15">
              <button type="button" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-lg font-medium">
                {f.q}
                <Plus size={18} className={`shrink-0 transition-transform ${openFaq === i ? "rotate-45" : ""}`} aria-hidden="true" />
              </button>
              {openFaq === i && <p className="pb-5 leading-relaxed text-[#14223b]/70">{f.a}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section id="kontakt" className="scroll-mt-28 text-white" style={{ background: navy }}>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Napište nám</h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/75">Ozveme se do jednoho pracovního dne. První konzultace je zdarma.</p>
            <p className="mt-8 leading-8 text-white/90">+420 123 456 789<br />kancelar@rovnovaha.example<br />Údolní 8, Brno</p>
          </div>
          <form className="grid gap-4 rounded-xl bg-white p-6 text-[#14223b] sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); submit("Zpráva účetní kanceláři"); }}>
            <label className="text-sm font-medium">Jméno<input required className={field} autoComplete="off" /></label>
            <label className="text-sm font-medium">E-mail<input required type="email" className={field} autoComplete="off" /></label>
            <label className="text-sm font-medium sm:col-span-2">Jsem
              <select className={field} value={who} onChange={(e) => setWho(e.target.value as "osvc")}>
                <option value="osvc">Živnostník</option>
                <option value="firma">Firma s.r.o.</option>
              </select>
            </label>
            <label className="text-sm font-medium sm:col-span-2">Zpráva<textarea rows={4} className={`${field} h-auto py-2`} /></label>
            <button type="submit" className="h-12 rounded-md font-medium text-white sm:col-span-2" style={{ background: navy }}>Odeslat</button>
          </form>
        </div>
      </section>
    </div>
  );
}
