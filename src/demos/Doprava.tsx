import { useMemo, useState } from "react";
import { AlertTriangle, CalendarRange, Check, Download, FileText, LayoutGrid, LogOut, Truck, UserRound, Users } from "lucide-react";
import { useDemoSubmit } from "./hooks";

const days = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const shifts = [
  { id: "R", label: "Ranní", time: "6:00 až 14:00" },
  { id: "O", label: "Odpolední", time: "14:00 až 22:00" },
] as const;
const drivers = ["Jan K.", "Petra M.", "Ondřej S.", "Lukáš V.", "Marek D.", "Eva H."];
type Key = `${number}-${"R" | "O"}`;
// two drivers needed per shift; a few holes so the admin view has something to fix
const initial: Record<Key, string[]> = {} as Record<Key, string[]>;
days.forEach((_, d) =>
  shifts.forEach((s, si) => {
    const a = drivers[(d + si * 2) % 6];
    const b = drivers[(d + si * 2 + 3) % 6];
    const holes = (d === 2 && s.id === "O") || (d === 5 && s.id === "R") || (d === 6 && s.id === "O");
    initial[`${d}-${s.id}`] = holes ? [a] : [a, b];
  }),
);
const NEED = 2;
const sky = "#5ad1ff";

export default function Doprava() {
  const submit = useDemoSubmit();
  const [role, setRole] = useState<"admin" | "ridic">("admin");
  const [plan, setPlan] = useState(initial);
  const [assign, setAssign] = useState<Key | null>(null);
  const [me] = useState("Petra M.");
  const [avail, setAvail] = useState<boolean[]>([true, true, false, true, true, false, false]);

  const holes = useMemo(() => (Object.keys(plan) as Key[]).filter((k) => plan[k].length < NEED), [plan]);
  const filled = (Object.values(plan) as string[][]).reduce((a, l) => a + l.length, 0);
  const mine = (Object.keys(plan) as Key[]).filter((k) => plan[k].includes(me));

  return (
    <div className="flex min-h-[calc(100vh-2.75rem)] bg-[#f3f5f8] text-[#0f1a2b]">
      <aside className="hidden w-60 shrink-0 flex-col bg-[#0f1a2b] p-4 text-white/80 lg:flex">
        <p className="flex items-center gap-2 px-2 py-3 font-semibold text-white"><Truck size={20} style={{ color: sky }} aria-hidden="true" /> Rychlík směny</p>
        <nav aria-label="Menu aplikace" className="mt-6 space-y-1 text-sm">
          {[
            { icon: LayoutGrid, l: "Rozpis směn", on: true },
            { icon: Users, l: "Řidiči" },
            { icon: FileText, l: "Podklady k fakturaci" },
            { icon: CalendarRange, l: "Historie změn" },
          ].map((i) => (
            <span key={i.l} className={`flex h-10 items-center gap-3 rounded-md px-3 ${i.on ? "bg-white/10 text-white" : ""}`}><i.icon size={17} aria-hidden="true" /> {i.l}</span>
          ))}
        </nav>
        <p className="mt-auto flex items-center gap-2 px-3 text-xs text-white/50"><LogOut size={14} aria-hidden="true" /> V ukázce vidíte jen rozpis</p>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 bg-white px-5 py-4">
          <div>
            <h1 className="text-xl font-semibold">{role === "admin" ? "Rozpis směn" : "Moje směny"}</h1>
            <p className="text-sm text-black/55">Týden 12. až 18. ledna</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-[#eef1f5] p-1 text-sm" role="tablist" aria-label="Přepnout pohled">
              <button type="button" role="tab" aria-selected={role === "admin"} onClick={() => setRole("admin")} className={`h-9 rounded-md px-3 font-medium ${role === "admin" ? "bg-white shadow-sm" : "text-black/60"}`}>Dispečer</button>
              <button type="button" role="tab" aria-selected={role === "ridic"} onClick={() => setRole("ridic")} className={`h-9 rounded-md px-3 font-medium ${role === "ridic" ? "bg-white shadow-sm" : "text-black/60"}`}>Řidič</button>
            </div>
            {role === "admin" && (
              <button type="button" onClick={() => submit("Export do Excelu")} className="hidden h-11 items-center gap-2 rounded-lg border border-black/15 bg-white px-3 text-sm font-medium sm:inline-flex">
                <Download size={16} aria-hidden="true" /> Excel
              </button>
            )}
          </div>
        </div>

        {role === "admin" ? (
          <div className="p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="Obsazeno" value={`${filled} z ${days.length * shifts.length * NEED}`} />
              <Stat label="Neobsazené směny" value={String(holes.length)} warn={holes.length > 0} />
              <Stat label="Odpracováno hodin" value={String(filled * 8)} />
            </div>
            {holes.length > 0 && (
              <p className="mt-4 flex items-center gap-2 rounded-lg bg-[#fff4d6] px-4 py-3 text-sm text-[#6b4a00]">
                <AlertTriangle size={16} aria-hidden="true" /> {holes.length} směny nemají dost řidičů. Klikněte na žluté pole a doplňte je.
              </p>
            )}
            <div className="mt-4 overflow-x-auto rounded-xl border border-black/10 bg-white">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="w-32 border-b border-black/10 p-3 text-left font-medium text-black/55">Směna</th>
                    {days.map((d, i) => <th key={d} className="border-b border-black/10 p-3 text-left font-medium text-black/55">{d} {12 + i}.</th>)}
                  </tr>
                </thead>
                <tbody>
                  {shifts.map((s) => (
                    <tr key={s.id}>
                      <th scope="row" className="border-b border-black/10 p-3 text-left align-top font-medium">
                        {s.label}
                        <span className="block text-xs font-normal text-black/50">{s.time}</span>
                      </th>
                      {days.map((_, d) => {
                        const k: Key = `${d}-${s.id}`;
                        const list = plan[k];
                        const short = list.length < NEED;
                        return (
                          <td key={k} className="border-b border-l border-black/10 p-1.5 align-top">
                            <button
                              type="button"
                              onClick={() => setAssign(k)}
                              className={`w-full space-y-1 rounded-md p-1.5 text-left ${short ? "bg-[#fff4d6] ring-1 ring-[#e8b400]" : "hover:bg-black/[0.03]"}`}
                              aria-label={`${s.label} ${days[d]}: ${list.join(", ")}${short ? ", chybí řidič" : ""}`}
                            >
                              {list.map((n) => <span key={n} className="block rounded bg-[#e6f6fd] px-2 py-1 text-xs font-medium text-[#0b4a66]">{n}</span>)}
                              {short && <span className="block rounded border border-dashed border-[#e8b400] px-2 py-1 text-xs text-[#6b4a00]">+ obsadit</span>}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 p-5 lg:grid-cols-2">
            <section className="rounded-xl border border-black/10 bg-white p-5">
              <h2 className="flex items-center gap-2 font-semibold"><UserRound size={18} aria-hidden="true" /> {me}, tvoje směny</h2>
              <ul className="mt-4 divide-y divide-black/10">
                {mine.map((k) => {
                  const [d, s] = k.split("-");
                  const sh = shifts.find((x) => x.id === s)!;
                  return (
                    <li key={k} className="flex items-center justify-between py-3">
                      <span><span className="font-medium">{days[+d]} {12 + +d}. 1.</span> <span className="text-black/60">{sh.label}</span></span>
                      <span className="text-sm tabular-nums text-black/60">{sh.time}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="rounded-xl border border-black/10 bg-white p-5">
              <h2 className="font-semibold">Dostupnost na příští týden</h2>
              <p className="mt-1 text-sm text-black/60">Dispečer vidí, kdy můžeš, a podle toho plánuje.</p>
              <div className="mt-4 grid grid-cols-7 gap-1.5">
                {days.map((d, i) => (
                  <button key={d} type="button" aria-pressed={avail[i]} onClick={() => setAvail(avail.map((v, j) => (j === i ? !v : v)))} className={`flex h-16 flex-col items-center justify-center rounded-lg text-sm font-medium ${avail[i] ? "bg-[#0f1a2b] text-white" : "bg-[#eef1f5] text-black/50"}`}>
                    {d}
                    {avail[i] && <Check size={14} className="mt-1" style={{ color: sky }} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => submit("Dostupnost")} className="mt-5 h-11 w-full rounded-lg bg-[#0f1a2b] text-sm font-medium text-white">Uložit dostupnost</button>
            </section>
          </div>
        )}
      </div>

      {assign && (
        <div className="fixed inset-0 z-[65] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setAssign(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="assign-title" className="w-full max-w-sm rounded-xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <p id="assign-title" className="font-semibold">
              {shifts.find((s) => s.id === assign.split("-")[1])!.label}, {days[+assign.split("-")[0]]} {12 + +assign.split("-")[0]}. 1.
            </p>
            <p className="mt-1 text-sm text-black/60">Klikem přidáte nebo odeberete řidiče. Potřeba {NEED}.</p>
            <ul className="mt-4 space-y-1.5">
              {drivers.map((n) => {
                const on = plan[assign].includes(n);
                return (
                  <li key={n}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPlan({ ...plan, [assign]: on ? plan[assign].filter((x) => x !== n) : [...plan[assign], n] })}
                      className={`flex h-11 w-full items-center justify-between rounded-lg border px-3 text-sm ${on ? "border-[#0f1a2b] bg-[#0f1a2b] text-white" : "border-black/10"}`}
                    >
                      {n} {on && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setAssign(null)} className="mt-4 h-11 w-full rounded-lg bg-[#5ad1ff] text-sm font-semibold text-[#0f1a2b]">Hotovo</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white p-4">
      <p className="text-sm text-black/55">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${warn ? "text-[#b07d00]" : ""}`}>{value}</p>
    </div>
  );
}
