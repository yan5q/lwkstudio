import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import type { OutreachBoard, OutreachDetail, OutreachLead, OutreachStage } from "@/lib/contract";

/*
 * Outreach dashboard: which firms were contacted, at what stage they are and what they answered.
 * Read-only. The outreach engine sends the data with every hourly run (POST /api/outreach/sync).
 */

const btn = "border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:border-foreground disabled:opacity-50";

const STAGE: Record<OutreachStage, string> = {
  found: "Čeká na odeslání",
  contacted: "Odesláno",
  replied: "Odpověděli",
  requested: "Chtějí ukázku",
  built: "Ukázka hotová",
  call: "Domluvený hovor",
  offer: "Nabídka",
  won: "Zakázka",
  live: "Web spuštěn",
  lost: "Bez zájmu",
  optout: "Nepsat",
};

const reachable = (l: OutreachLead) => !!l.email || !!l.form;

const FILTERS: { key: string; label: string; test: (l: OutreachLead) => boolean }[] = [
  { key: "all", label: "Vše", test: () => true },
  { key: "sent", label: "Odesláno, čeká se", test: (l) => l.stage === "contacted" },
  { key: "answered", label: "Odpověděli", test: (l) => !!l.repliedAt },
  { key: "demo", label: "Chtějí ukázku", test: (l) => l.stage === "requested" || l.stage === "built" },
  { key: "won", label: "Zakázky", test: (l) => l.stage === "won" || l.stage === "live" },
  { key: "queue", label: "Čeká na odeslání", test: (l) => l.stage === "found" && reachable(l) },
  { key: "noemail", label: "Bez kontaktu", test: (l) => l.stage === "found" && !reachable(l) },
];

const PRAGUE = "Europe/Prague";
const dayFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: PRAGUE, day: "numeric", month: "numeric" });
const timeFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: PRAGUE, day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
const dayKey = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: PRAGUE });
/** Older records carry only a date. */
const fmt = (iso: string) => (iso.length > 10 ? timeFmt : dayFmt).format(new Date(iso));
const isToday = (iso: string) => (iso.length > 10 ? dayKey(new Date(iso)) : iso) === dayKey(new Date());

const lastEvent = (l: OutreachLead) => l.repliedAt ?? l.sentAt.at(-1) ?? "";
const urgent = (l: OutreachLead) => l.stage === "replied" || l.stage === "requested";
const stageLabel = (l: OutreachLead) =>
  l.stage === "contacted" && l.touches > 1 ? `Připomenuto (${l.touches}. zpráva)` : l.stage === "found" && !reachable(l) ? "Bez kontaktu" : STAGE[l.stage];

function Tile({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

function Detail({ lead, mailbox }: { lead: OutreachLead; mailbox: string }) {
  const [d, setD] = useState<OutreachDetail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let on = true;
    adminApi<OutreachDetail>(`/outreach/${lead.slug}`)
      .then((r) => on && setD(r))
      .catch((e: Error) => on && setError(e.message));
    return () => { on = false; };
  }, [lead.slug]);

  if (error) return <p className="p-4 text-sm text-destructive">{error}</p>;
  if (!d) return <p className="p-4 text-sm text-muted-foreground">Načítám…</p>;
  const gmail = `https://mail.google.com/mail/?authuser=${encodeURIComponent(mailbox)}#search/${encodeURIComponent(lead.email)}`;
  return (
    <div className="grid gap-5 p-4 text-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {lead.website && <a href={lead.website} target="_blank" rel="noopener noreferrer" className="underline">Jejich web ↗</a>}
          {lead.form && <a href={lead.form} target="_blank" rel="noopener noreferrer" className="underline">Kontaktní formulář ↗</a>}
          {lead.phone && <a href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`} className="underline">{lead.phone}</a>}
          {lead.email && lead.touches > 0 && <a href={gmail} target="_blank" rel="noopener noreferrer" className="underline">Otevřít v Gmailu ↗</a>}
        </div>
        {d.replies.map((r, i) => (
          <div key={i}>
            <h4 className="font-medium">Odpověď firmy, {fmt(r.at)}</h4>
            <p className="mt-1 whitespace-pre-line break-words border border-border bg-card p-3">{r.text || "Text není uložený."}</p>
          </div>
        ))}
        {!!d.problems.length && (
          <div>
            <h4 className="font-medium">Co je špatně na jejich webu</h4>
            <ul className="mt-1 list-disc pl-5 text-muted-foreground">{d.problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        <div>
          <h4 className="font-medium">Historie</h4>
          {d.history.length ? (
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {d.history.map((h, i) => <li key={i} className="break-words"><span className="tabular-nums">{fmt(h.at)}</span> · {h.text}</li>)}
            </ul>
          ) : <p className="mt-1 text-muted-foreground">Zatím nic.</p>}
        </div>
      </div>
      {d.lastEmail && (
        <div className="min-w-0">
          <h4 className="font-medium">{lead.touches ? "Poslední odeslaná zpráva" : "Připravená zpráva"}</h4>
          <p className="mt-1 whitespace-pre-line break-words border border-border bg-card p-3">{d.lastEmail}</p>
        </div>
      )}
    </div>
  );
}

function Connection({ created, onChange }: { created: string | null; onChange: () => void }) {
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState("");
  const make = async () => {
    if (created && !window.confirm("Vytvořit nový klíč? Dosavadní přestane platit a rozesílání se odpojí, dokud nový nevložíte.")) return;
    try {
      setToken((await adminApi<{ token: string }>("/outreach/token", "POST")).token);
      setMsg("");
      onChange();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Klíč se nepodařilo vytvořit.");
    }
  };
  const copy = () => navigator.clipboard.writeText(token).then(() => setMsg("Zkopírováno."), () => setMsg("Označte klíč a zkopírujte ho ručně."));
  return (
    <section className="border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">Propojení s rozesíláním</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {created ? `Klíč vytvořen ${fmt(created)}.` : "Vytvořte klíč a vložte ho do nastavení prostředí „agency“ v Claude (Network secrets)."}
          </p>
        </div>
        <button onClick={make} className={btn}>{created ? "Vytvořit nový klíč" : "Vytvořit klíč"}</button>
      </div>
      {token && (
        <div className="mt-4 border border-foreground p-3 text-sm">
          <p>Klíč se zobrazí jen teď. Nikomu ho neposílejte, ani do chatu.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 break-all bg-secondary px-2 py-1.5">{token}</code>
            <button onClick={copy} className={btn}>Kopírovat</button>
          </div>
        </div>
      )}
      <p role="status" className="text-sm text-muted-foreground">{msg}</p>
    </section>
  );
}

export function AdminOutreach() {
  const [data, setData] = useState<OutreachBoard | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("");

  const load = useCallback(() => adminApi<OutreachBoard>("/outreach").then((d) => {
    setData(d);
    setNow(Date.now());
    setError("");
  }).catch((e: Error) => setError(e.message)), []);
  useEffect(() => {
    void load();
    const t = window.setInterval(load, 60_000);
    return () => window.clearInterval(t);
  }, [load]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const test = FILTERS.find((f) => f.key === filter)?.test ?? (() => true);
    return (data?.leads ?? [])
      .filter((l) => test(l) && (!q || `${l.name} ${l.trade} ${l.town} ${l.email}`.toLowerCase().includes(q)))
      .sort((a, b) => Number(urgent(b)) - Number(urgent(a)) || lastEvent(b).localeCompare(lastEvent(a)) || b.score - a.score);
  }, [data, filter, query]);

  if (!data) return <p className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>{error || "Načítám…"}</p>;

  const leads = data.leads;
  const contacted = leads.filter((l) => l.touches > 0);
  const answered = leads.filter((l) => l.repliedAt);
  const sent = leads.flatMap((l) => l.sentAt);
  const count = (key: string) => leads.filter(FILTERS.find((f) => f.key === key)!.test).length;
  const stale = data.lastSync !== null && now - Date.parse(data.lastSync) > 3 * 3_600_000;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight">Rozesílání</h1>
          <p className={`mt-1 text-sm ${stale ? "text-destructive" : "text-muted-foreground"}`}>
            {!data.lastSync ? "Zatím nepřišla žádná data." : stale
              ? `Pozor: data jsou z ${fmt(data.lastSync)}. Hodinový běh se od té doby neozval.`
              : `Aktualizováno ${fmt(data.lastSync)}. Data přicházejí s každým hodinovým během.`}
          </p>
          {error && <p role="alert" className="text-sm text-destructive">Obnovení se nepovedlo: {error}</p>}
        </div>
        <button onClick={load} className={btn}>Obnovit</button>
      </div>

      {data.lastSync && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <Tile label="Oslovené firmy" value={contacted.length} note={`čeká na odeslání: ${count("queue")}`} />
            <Tile label="Odeslané zprávy" value={sent.length} note={`dnes ${sent.filter(isToday).length}`} />
            <Tile label="Odpověděli" value={answered.length} note={contacted.length ? `${Math.round((answered.length / contacted.length) * 100)} % oslovených` : undefined} />
            <Tile label="Chtějí ukázku" value={count("demo")} />
            <Tile label="Zakázky" value={count("won")} />
          </div>

          <section className="border border-border bg-card">
            <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
              {FILTERS.map((f) => (
                <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
                  className={`px-3 py-1.5 text-sm ${filter === f.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  {f.label} <span className="tabular-nums">{count(f.key)}</span>
                </button>
              ))}
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hledat firmu nebo město" aria-label="Hledat firmu nebo město"
                className="w-full border border-input-border bg-input px-2.5 py-1.5 text-sm outline-none focus:border-foreground sm:ml-auto sm:w-60" />
            </div>
            {!rows.length ? <p className="p-4 text-sm text-muted-foreground">Tady zatím žádná firma není.</p> : (
              <ul className="divide-y divide-border">
                {rows.map((l) => (
                  <li key={l.slug}>
                    <button onClick={() => setOpen(open === l.slug ? "" : l.slug)} aria-expanded={open === l.slug}
                      className="grid w-full gap-x-4 gap-y-1 px-4 py-3 text-left text-sm hover:bg-secondary md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1.6fr)]">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{l.name}</span>
                        <span className="block truncate text-muted-foreground">{l.email || (l.stage === "optout" ? "adresa smazána" : l.form ? "jen kontaktní formulář" : "e-mail nemáme")}</span>
                      </span>
                      <span className="min-w-0 text-muted-foreground"><span className="block truncate">{l.town}</span><span className="block truncate">{l.trade}</span></span>
                      <span className={urgent(l) ? "font-semibold text-destructive" : l.stage === "won" || l.stage === "live" ? "font-semibold" : ""}>{stageLabel(l)}</span>
                      <span className="text-muted-foreground">
                        {!!l.sentAt.length && <span className="block">Odesláno {fmt(l.sentAt.at(-1)!)}</span>}
                        {l.repliedAt ? <span className="block text-foreground">Odpověď {fmt(l.repliedAt)}</span>
                          : l.stage === "contacted" && l.next ? <span className="block">Připomenout {fmt(l.next)}</span> : null}
                      </span>
                    </button>
                    {open === l.slug && <div className="border-t border-border bg-background"><Detail lead={l} mailbox={data.mailbox} /></div>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border border-border bg-card p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight">Hodinové běhy</h2>
            {!data.runs.length ? <p className="mt-3 text-sm text-muted-foreground">Zatím žádný zapsaný běh.</p> : (
              <ul className="mt-3 max-h-80 divide-y divide-border overflow-y-auto border-y border-border text-sm">
                {data.runs.map((r) => (
                  <li key={r.id} className="flex gap-4 py-2"><span className="w-24 shrink-0 tabular-nums text-muted-foreground">{fmt(r.createdAt)}</span><span className="min-w-0 break-words">{r.note}</span></li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      <Connection created={data.tokenCreated} onChange={load} />
    </div>
  );
}
