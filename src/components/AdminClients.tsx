import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  STAGES, downloadFile, formatCzk, formatDay, formatSize, formatStamp, invoiceState, todayIso,
  type ClientProject, type Stage,
} from "@/lib/clientZone";

// Admin side of the client zone: clients, their projects, milestones, invoices and files.

interface ClientRow {
  id: string;
  name: string;
  email: string;
  company: string;
  lastLoginAt: string | null;
  projectCount: number;
}

interface Detail {
  client: ClientRow;
  projects: ClientProject[];
  invoiceFiles: { id: string; projectId: string; name: string }[];
}

const input = "w-full border border-input-border bg-input px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-foreground";
const btn = "border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50";
const btnQuiet = "border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:border-foreground";
const btnDanger = "border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground";

const token = () => localStorage.getItem("adminToken") ?? "";

async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, ...(body && !isForm ? { "Content-Type": "application/json" } : {}) },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const r = await res.json().catch(() => ({}));
  if (!res.ok || !r.success) throw new Error(r.error || `Chyba ${res.status}`);
  return r.data as T;
}

const fail = (e: unknown) => window.alert(e instanceof Error ? e.message : "Něco se pokazilo.");
const formValues = (e: FormEvent<HTMLFormElement>) =>
  Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;

export function AdminClients() {
  const [clients, setClients] = useState<ClientRow[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const loadClients = useCallback(() => api<ClientRow[]>("/clients").then(setClients).catch(() => setClients([])), []);
  useEffect(() => void loadClients(), [loadClients]);

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const c = await api<ClientRow>("/clients", "POST", formValues(e));
      form.reset();
      setAdding(false);
      await loadClients();
      setSelected(c.id);
    } catch (err) {
      fail(err);
    }
  };

  return (
    <div className="mb-8 border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">Klientská zóna</h2>
          <p className="text-sm text-muted-foreground">Klienti se přihlašují odkazem z e-mailu na lwkstudio.com/klient.</p>
        </div>
        <button className={btn} onClick={() => setAdding((a) => !a)}>{adding ? "Zavřít" : "Nový klient"}</button>
      </div>

      {adding && (
        <form onSubmit={create} className="mt-4 grid gap-3 bg-secondary p-4 sm:grid-cols-4">
          <input name="name" required placeholder="Jméno" className={input} />
          <input name="email" type="email" required placeholder="E-mail" className={input} />
          <input name="company" placeholder="Firma (nepovinné)" className={input} />
          <button className={btn}>Přidat klienta</button>
        </form>
      )}

      {!clients ? (
        <p className="mt-4 text-sm text-muted-foreground">Načítám</p>
      ) : !clients.length ? (
        <p className="mt-4 text-sm text-muted-foreground">Zatím žádní klienti.</p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {clients.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(selected === c.id ? null : c.id)}
              className={`border px-3 py-2 text-left text-sm ${selected === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground"}`}
            >
              <span className="font-medium">{c.name}</span>
              <span className={`block text-xs ${selected === c.id ? "opacity-70" : "text-muted-foreground"}`}>
                {c.company || c.email} · {c.projectCount} {c.projectCount === 1 ? "projekt" : c.projectCount >= 2 && c.projectCount <= 4 ? "projekty" : "projektů"}
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <ClientDetail
          key={selected}
          id={selected}
          onChanged={loadClients}
          onDeleted={() => { setSelected(null); loadClients(); }}
        />
      )}
    </div>
  );
}

function ClientDetail({ id, onChanged, onDeleted }: { id: string; onChanged: () => void; onDeleted: () => void }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(() => api<Detail>(`/clients/${id}`).then(setDetail).catch(fail), [id]);
  useEffect(() => void load(), [load]);

  if (!detail) return <p className="mt-6 text-sm text-muted-foreground">Načítám</p>;
  const { client } = detail;

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await api(`/clients/${id}`, "PUT", formValues(e));
      setNote("Uloženo");
      onChanged();
      load();
    } catch (err) {
      fail(err);
    }
  };
  const invite = async () => {
    try {
      await api(`/clients/${id}/invite`, "POST");
      setNote(`Odkaz odeslán na ${client.email}`);
    } catch (err) {
      fail(err);
    }
  };
  const logoutAll = async () => {
    if (!window.confirm(`Odhlásit ${client.name} ze všech zařízení?`)) return;
    await api(`/clients/${id}/logout`, "POST").catch(fail);
    setNote("Klient je odhlášený všude");
  };
  const remove = async () => {
    if (!window.confirm(`Smazat klienta ${client.name} i se všemi projekty, fakturami a soubory? Nejde to vrátit.`)) return;
    await api(`/clients/${id}`, "DELETE").then(onDeleted).catch(fail);
  };
  const addProject = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    await api(`/clients/${id}/projects`, "POST", formValues(e)).then(() => { form.reset(); load(); onChanged(); }).catch(fail);
  };

  return (
    <div className="mt-6 border-t border-border pt-6">
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-4">
        <input name="name" defaultValue={client.name} required className={input} aria-label="Jméno" />
        <input name="email" type="email" defaultValue={client.email} required className={input} aria-label="E-mail" />
        <input name="company" defaultValue={client.company} placeholder="Firma" className={input} aria-label="Firma" />
        <button className={btnQuiet}>Uložit údaje</button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className={btn} onClick={invite}>{client.lastLoginAt ? "Poslat přihlašovací odkaz" : "Poslat pozvánku e-mailem"}</button>
        <button className={btnQuiet} onClick={logoutAll}>Odhlásit všude</button>
        <button className={btnDanger} onClick={remove}>Smazat klienta</button>
        <span className="text-sm text-muted-foreground">
          {note || (client.lastLoginAt ? `Naposledy přihlášen ${formatStamp(client.lastLoginAt)}` : "Zatím se nepřihlásil")}
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {detail.projects.map((p) => (
          <ProjectEditor key={p.id} project={p} invoiceFiles={detail.invoiceFiles} reload={load} onDeleted={() => { load(); onChanged(); }} />
        ))}
      </div>

      <form onSubmit={addProject} className="mt-6 flex gap-2">
        <input name="title" required placeholder="Název nového projektu, např. Nový web pekárny" className={input} />
        <button className={`${btn} whitespace-nowrap`}>Přidat projekt</button>
      </form>
    </div>
  );
}

function ProjectEditor({
  project, invoiceFiles, reload, onDeleted,
}: {
  project: ClientProject;
  invoiceFiles: Detail["invoiceFiles"];
  reload: () => void;
  onDeleted: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const pid = project.id;
  const run = (p: Promise<unknown>) => p.then(reload).catch(fail);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await api(`/client-projects/${pid}`, "PUT", formValues(e));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      reload();
    } catch (err) {
      fail(err);
    }
  };
  const remove = () => {
    if (window.confirm(`Smazat projekt ${project.title} i s fakturami a soubory?`)) api(`/client-projects/${pid}`, "DELETE").then(onDeleted).catch(fail);
  };
  const addMilestone = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(api(`/client-projects/${pid}/milestones`, "POST", formValues(e)).then(() => form.reset()));
  };
  const addInvoice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(api(`/client-projects/${pid}/invoices`, "POST", new FormData(form)).then(() => form.reset()));
  };
  const addLink = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(api(`/client-projects/${pid}/files`, "POST", formValues(e)).then(() => form.reset()));
  };
  const upload = (files: FileList | null) => {
    if (!files?.length) return;
    run(Promise.all(Array.from(files).map((f) => {
      const fd = new FormData();
      fd.append("file", f);
      return api(`/client-projects/${pid}/files`, "POST", fd);
    })));
  };
  const dl = (id: string, name: string) => downloadFile(`/api/admin/client-files/${id}`, token(), name).catch(fail);

  return (
    <div className="border border-border p-4">
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-6">
        <input name="title" defaultValue={project.title} required className={`${input} sm:col-span-3`} aria-label="Název projektu" />
        <select name="stage" defaultValue={project.stage} className={`${input} sm:col-span-1`} aria-label="Fáze">
          {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          <option value={"paused" satisfies Stage}>Pozastaveno</option>
        </select>
        <input name="previewUrl" defaultValue={project.previewUrl} placeholder="Odkaz na náhled (https://…)" className={`${input} sm:col-span-2`} aria-label="Náhled" />
        <input name="nextStep" defaultValue={project.nextStep} placeholder="Co je teď na řadě" className={`${input} sm:col-span-4`} aria-label="Další krok" />
        <select name="nextStepOwner" defaultValue={project.nextStepOwner} className={`${input} sm:col-span-2`} aria-label="Na kom je další krok">
          <option value="me">Pracuji na tom já</option>
          <option value="client">Čekám na klienta</option>
        </select>
        <textarea name="summary" defaultValue={project.summary} rows={2} placeholder="Krátký popis projektu pro klienta" className={`${input} sm:col-span-6`} aria-label="Popis" />
        <div className="flex items-center gap-2 sm:col-span-6">
          <button className={btn}>Uložit projekt</button>
          {saved && <span className="text-sm text-positive">Uloženo</span>}
          <button type="button" className={`${btnDanger} ml-auto`} onClick={remove}>Smazat projekt</button>
        </div>
      </form>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Milníky</h4>
          <ul className="space-y-1.5">
            {project.milestones.map((m) => (
              <li key={m.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox" checked={m.done} aria-label={`Hotovo: ${m.title}`}
                  onChange={(e) => run(api(`/client-milestones/${m.id}`, "PUT", { done: e.target.checked }))}
                />
                <span className={m.done ? "text-muted-foreground line-through" : ""}>{m.title}</span>
                {m.dueDate && <span className="text-xs text-muted-foreground">{formatDay(m.dueDate)}</span>}
                <button className="ml-auto text-xs text-destructive hover:underline" onClick={() => run(api(`/client-milestones/${m.id}`, "DELETE"))}>smazat</button>
              </li>
            ))}
          </ul>
          <form onSubmit={addMilestone} className="mt-2 flex gap-2">
            <input name="title" required placeholder="Nový milník" className={input} />
            <input name="dueDate" type="date" className={`${input} w-36`} aria-label="Termín" />
            <button className={btnQuiet}>+</button>
          </form>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Faktury</h4>
          <ul className="space-y-2">
            {project.invoices.map((inv) => {
              const pdf = inv.fileId ? invoiceFiles.find((f) => f.id === inv.fileId) : null;
              return (
                <li key={inv.id} className="text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{inv.number}</span>
                    <span>{formatCzk(inv.amountHal)}</span>
                    <span className="text-xs text-muted-foreground">{invoiceState(inv).label}</span>
                    <button className="ml-auto text-xs text-destructive hover:underline" onClick={() => window.confirm(`Smazat fakturu ${inv.number}?`) && run(api(`/client-invoices/${inv.id}`, "DELETE"))}>smazat</button>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {inv.label && <span>{inv.label}</span>}
                    <span>splatnost {formatDay(inv.dueOn) || "neuvedena"}</span>
                    <select
                      value={inv.status} aria-label={`Stav faktury ${inv.number}`}
                      className="border border-border px-1 py-0.5 text-xs"
                      onChange={(e) => run(api(`/client-invoices/${inv.id}`, "PUT", { ...inv, amount: inv.amountHal / 100, status: e.target.value }))}
                    >
                      <option value="unpaid">K úhradě</option>
                      <option value="paid">Zaplaceno</option>
                      <option value="cancelled">Stornováno</option>
                    </select>
                    {pdf && <button className="underline" onClick={() => dl(pdf.id, pdf.name)}>PDF</button>}
                    {inv.url && <a href={inv.url} target="_blank" rel="noopener noreferrer" className="underline">odkaz</a>}
                  </div>
                </li>
              );
            })}
          </ul>
          <form onSubmit={addInvoice} className="mt-2 grid grid-cols-2 gap-2">
            <input name="number" required placeholder="Číslo" className={input} />
            <input name="amount" required inputMode="decimal" placeholder="Částka Kč" className={input} />
            <input name="label" placeholder="Popis, např. Záloha 50 %" className={`${input} col-span-2`} />
            <label className="text-xs text-muted-foreground">Vystaveno<input name="issuedOn" type="date" required defaultValue={todayIso()} className={input} /></label>
            <label className="text-xs text-muted-foreground">Splatnost<input name="dueOn" type="date" className={input} /></label>
            <input name="url" placeholder="Odkaz na fakturu (nepovinné)" className={`${input} col-span-2`} />
            <label className="col-span-2 text-xs text-muted-foreground">PDF faktury (nepovinné)<input name="file" type="file" accept=".pdf" className="mt-1 block w-full text-xs" /></label>
            <select name="status" defaultValue="unpaid" className={input} aria-label="Stav">
              <option value="unpaid">K úhradě</option>
              <option value="paid">Zaplaceno</option>
            </select>
            <button className={btnQuiet}>Přidat fakturu</button>
          </form>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Podklady</h4>
          <ul className="space-y-1.5">
            {project.files.map((f) => (
              <li key={f.id} className="flex items-center gap-2 text-sm">
                {f.isUpload ? (
                  <button className="truncate text-left underline" onClick={() => dl(f.id, f.name)}>{f.name}</button>
                ) : (
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="truncate underline">{f.name}</a>
                )}
                <span className="shrink-0 text-xs text-muted-foreground">
                  {f.uploadedBy === "client" ? "od klienta" : "ode mě"}{f.isUpload ? `, ${formatSize(f.size)}` : ""}
                </span>
                <button className="ml-auto shrink-0 text-xs text-destructive hover:underline" onClick={() => window.confirm(`Smazat ${f.name}?`) && run(api(`/client-files/${f.id}`, "DELETE"))}>smazat</button>
              </li>
            ))}
          </ul>
          <label className={`${btnQuiet} mt-2 inline-block cursor-pointer`}>
            Nahrát soubor
            <input type="file" multiple className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          </label>
          <form onSubmit={addLink} className="mt-2 flex gap-2">
            <input name="name" placeholder="Název" className={`${input} w-28`} />
            <input name="url" required placeholder="https://…" className={input} />
            <button className={btnQuiet}>+</button>
          </form>
        </div>
      </div>
    </div>
  );
}
