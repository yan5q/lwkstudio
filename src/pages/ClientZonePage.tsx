import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, Download, FileText, Link2, LogOut, Trash2, Upload } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { IndexLink, SplitButton, container, iconProps } from "@/components/brand";
import { Field, FormStyles, Notice, rules, useForm } from "@/components/contact/form";
import { company, people } from "@/data/site";
import {
  CLIENT_TOKEN_KEY, STAGES, downloadFile, formatCzk, formatDay, formatSize, formatStamp, invoiceState, stageLabel,
  type ClientProject, type Invoice, type SharedFile,
} from "@/lib/clientZone";

const quietButton =
  "press inline-flex min-h-11 items-center gap-2 border border-input-border bg-card px-4 text-[15px] font-medium text-foreground duration-150 hover-line";
const iconButton =
  "press inline-flex h-11 w-11 shrink-0 items-center justify-center border border-input-border duration-150 hover-line";
const denis = people.find((p) => p.id === "denis")!;
/** Until the studio mailbox exists, questions go to Denis. */
const helpEmail = company.emailIsPlaceholder ? denis.email : company.email;

interface Me {
  client: { name: string; email: string; company: string };
  projects: ClientProject[];
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <SEO title="Klientská zóna" description="Stav vašeho projektu, faktury a podklady na jednom místě." noindex />
      <FormStyles />
      <main className="min-h-screen">
        <div className={`${container} pt-36 pb-16 lg:pt-44 lg:pb-[104px]`}>{children}</div>
      </main>
      <Footer />
    </>
  );
}

/* ---------- logged out ---------- */

function LoginForm({ notice }: { notice?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const form = useForm({ email: "" }, { email: rules.email("cs") }, "client");
  const email = form.values.email.trim();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending" || !form.check()) return;
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/klient/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).then((r) => r.json());
      if (!r.success) throw new Error(r.error || r.message);
      setState("sent");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Odkaz se nepodařilo poslat. Zkuste to prosím znovu.");
      setState("error");
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-6">
        <h1 className="t-h1">Váš projekt na jednom místě.</h1>
        <p className="t-body mt-6 max-w-[46ch] text-muted-foreground">
          Stav projektu, co je na řadě, faktury a podklady. Bez hesla: pošleme vám odkaz na e-mail.
        </p>
      </div>
      <div className="lg:col-span-6 lg:pt-4">
        {notice && (
          <div className="mb-6">
            <Notice>{notice}</Notice>
          </div>
        )}
        {state === "sent" ? (
          <div className="enter border border-line bg-card p-6 sm:p-10" role="status">
            <h2 className="t-h3">Zkontrolujte e-mail.</h2>
            <p className="mt-3 text-[17px] text-muted-foreground">
              Pokud je <span className="font-medium text-foreground break-all">{email}</span> u nás vedený jako klient, právě vám přišel
              odkaz pro přihlášení. Platí 30 minut. Nic nepřišlo? Mrkněte do spamu, nebo napište na{" "}
              <a href={`mailto:${helpEmail}`} className="text-foreground underline underline-offset-4">{helpEmail}</a>.
            </p>
            <button type="button" onClick={() => setState("idle")} className="mt-6 inline-flex min-h-11 items-center text-[15px] font-medium underline underline-offset-4">
              Zadat jiný e-mail
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="border border-line bg-card p-6 sm:p-10">
            <div className="mt-6">
              <Field lang="cs" label="E-mail, na který nám píšete" f={form.field("email")} type="email" inputMode="email" autoComplete="email" placeholder="jana@firma.cz" required />
            </div>
            {state === "error" && (
              <div className="mt-4">
                <Notice>{error}</Notice>
              </div>
            )}
            <div className="mt-8">
              <SplitButton type="submit" disabled={state === "sending"}>
                {state === "sending" ? "Posíláme odkaz" : "Poslat přihlašovací odkaz"}
              </SplitButton>
            </div>
            <p className="mt-8 border-t border-line pt-6 text-[15px] text-muted-foreground">
              Ještě spolu nespolupracujeme?{" "}
              <Link to="/poptavka" className="text-foreground underline underline-offset-4">Začněte poptávkou</Link>
              {" "}nebo <Link to="/contact" className="text-foreground underline underline-offset-4">nám napište</Link>.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------- logged in ---------- */

function StageTrack({ stage }: { stage: ClientProject["stage"] }) {
  const current = STAGES.findIndex((s) => s.key === stage);
  return (
    <div>
      <ol className="grid grid-cols-5 gap-1" aria-label="Fáze projektu">
        {STAGES.map((s, i) => {
          const state = stage === "paused" ? "todo" : i < current ? "done" : i === current ? "now" : "todo";
          return (
            <li key={s.key} aria-current={state === "now" ? "step" : undefined}>
              <div className={`h-1.5 ${state === "done" ? "bg-foreground" : state === "now" ? "bg-lead" : "bg-line"}`} />
              <p className={`label mt-2 truncate ${state === "now" ? "!text-foreground" : ""}`}>
                <span className="tabular">{String(i + 1).padStart(2, "0")}</span> <span className="hidden sm:inline">{s.label}</span>
                <span className="sr-only sm:hidden">{s.label}</span>
              </p>
            </li>
          );
        })}
      </ol>
      {stage === "paused" && <p className="mt-3 text-sm text-muted-foreground">Projekt je teď pozastavený.</p>}
    </div>
  );
}

const toneClass: Record<ReturnType<typeof invoiceState>["tone"], string> = {
  ok: "text-positive",
  warn: "text-foreground",
  late: "text-accent-text",
  off: "text-muted-foreground line-through",
};

function Invoices({ invoices, onDownload }: { invoices: Invoice[]; onDownload: (id: string, name: string) => void }) {
  if (!invoices.length) return <p className="border border-dashed border-line px-4 py-5 text-[15px] text-muted-foreground">Zatím žádné faktury.</p>;
  const open = invoices.filter((i) => invoiceState(i).tone === "warn" || invoiceState(i).tone === "late");
  const due = open.reduce((s, i) => s + i.amountHal, 0);
  return (
    <>
      {due > 0 && (
        <p className="mb-4 flex items-baseline justify-between gap-3 border-l-2 border-lead bg-background px-4 py-3"><span className="label">K úhradě celkem</span> <span className="font-mono text-lg tabular">{formatCzk(due)}</span></p>
      )}
      <ul className="divide-y divide-line border-y border-line">
        {invoices.map((inv) => {
          const st = invoiceState(inv);
          return (
            <li key={inv.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
              <div className="min-w-0">
                <p className="font-medium">{inv.label || `Faktura ${inv.number}`}</p>
                <p className="font-mono text-xs tabular text-muted-foreground">
                  č. {inv.number}, vystaveno {formatDay(inv.issuedOn)}{inv.dueOn ? `, splatnost ${formatDay(inv.dueOn)}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-mono text-[15px] tabular">{formatCzk(inv.amountHal)}</p>
                  <p className={`label ${toneClass[st.tone]}`}>{st.label}</p>
                </div>
                {inv.fileId ? (
                  <button type="button" onClick={() => onDownload(inv.fileId!, `faktura-${inv.number}.pdf`)} className={iconButton} aria-label={`Stáhnout fakturu ${inv.number}`}>
                    <Download size={16} {...iconProps} aria-hidden />
                  </button>
                ) : inv.url ? (
                  <a href={inv.url} target="_blank" rel="noopener noreferrer" className={iconButton} aria-label={`Otevřít fakturu ${inv.number}`}>
                    <ArrowUpRight size={16} {...iconProps} aria-hidden />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Files({
  project, onDownload, onUploaded, onDelete,
}: {
  project: ClientProject;
  onDownload: (id: string, name: string) => void;
  onUploaded: () => void;
  onDelete: (f: SharedFile) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} má přes 10 MB. Pošlete ho prosím odkazem (WeTransfer, Disk Google).`);
        const fd = new FormData();
        fd.append("file", file);
        const r = await fetch(`/api/klient/projects/${project.id}/files`, {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem(CLIENT_TOKEN_KEY)}` },
          body: fd,
        }).then((r) => r.json());
        if (!r.success) throw new Error(r.error || "Nahrání se nepodařilo.");
      }
      onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nahrání se nepodařilo.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <>
      {project.files.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {project.files.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                {f.isUpload ? <FileText size={16} {...iconProps} className="shrink-0 text-muted-foreground" aria-hidden /> : <Link2 size={16} {...iconProps} className="shrink-0 text-muted-foreground" aria-hidden />}
                <div className="min-w-0">
                  {f.isUpload ? (
                    <button type="button" onClick={() => onDownload(f.id, f.name)} className="block max-w-full truncate text-left hover:underline underline-offset-4">{f.name}</button>
                  ) : (
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="block truncate hover:underline underline-offset-4">{f.name}</a>
                  )}
                  <p className="font-mono text-xs tabular text-muted-foreground">
                    {f.uploadedBy === "client" ? "od vás" : "od nás"}, {formatStamp(f.createdAt)}{f.isUpload ? `, ${formatSize(f.size)}` : ""}
                  </p>
                </div>
              </div>
              {f.uploadedBy === "client" && (
                <button type="button" onClick={() => onDelete(f)} className="press inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground duration-150 hover:text-accent-text" aria-label={`Smazat ${f.name}`}>
                  <Trash2 size={16} {...iconProps} aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-dashed border-line px-4 py-5 text-[15px] text-muted-foreground">Zatím tu nic není. Pošlete nám texty, loga nebo fotky.</p>
      )}
      <input ref={input} type="file" multiple className="sr-only" id={`up-${project.id}`} onChange={(e) => upload(e.target.files)} />
      <label htmlFor={`up-${project.id}`} className={`${quietButton} mt-4 cursor-pointer has-[:focus-visible]:outline-2 ${busy ? "pointer-events-none opacity-50" : ""}`}>
        <Upload size={16} {...iconProps} aria-hidden /> {busy ? "Nahráváme" : "Nahrát podklady"}
      </label>
      <p className="mt-2 text-sm text-muted-foreground">Texty, loga, fotky. Do 10 MB na soubor.</p>
      {error && <p className="mt-2 text-sm text-accent-text" role="alert">{error}</p>}
    </>
  );
}

function ProjectCard({ project, reload }: { project: ClientProject; reload: () => void }) {
  const token = localStorage.getItem(CLIENT_TOKEN_KEY) ?? "";
  const done = project.milestones.filter((m) => m.done).length;
  const download = (id: string, name: string) =>
    downloadFile(`/api/klient/files/${id}`, token, name).catch((e) => window.alert(e.message));
  const remove = async (f: SharedFile) => {
    if (!window.confirm(`Smazat ${f.name}?`)) return;
    await fetch(`/api/klient/files/${f.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    reload();
  };

  return (
    <article className="border border-line bg-card p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label">
            <span className="label-num">{stageLabel(project.stage)}</span> · aktualizováno <span className="tabular">{formatStamp(project.updatedAt)}</span>
          </p>
          <h2 className="t-h2 mt-3">{project.title}</h2>
        </div>
        {project.previewUrl && (
          <a href={project.previewUrl} target="_blank" rel="noopener noreferrer" className={quietButton}>
            Náhled webu <ArrowUpRight size={16} {...iconProps} aria-hidden />
          </a>
        )}
      </div>

      <div className="mt-8"><StageTrack stage={project.stage} /></div>

      {project.nextStep && (
        <div className={`mt-8 border-l-2 bg-background px-5 py-4 ${project.nextStepOwner === "client" ? "border-lead" : "border-line"}`}>
          <p className="label">{project.nextStepOwner === "client" ? "Čekáme na vás" : "Teď na tom pracujeme"}</p>
          <p className="mt-1 text-[17px] font-medium">{project.nextStep}</p>
        </div>
      )}

      {project.summary && <p className="mt-6 max-w-[64ch] whitespace-pre-line text-[17px] text-muted-foreground">{project.summary}</p>}

      <div className="mt-10 grid gap-10 border-t border-line pt-8 lg:grid-cols-3">
        <section aria-labelledby={`ms-${project.id}`}>
          <div className="mb-4 flex items-baseline justify-between">
            <h3 id={`ms-${project.id}`} className="font-sans text-[19px] font-medium">Milníky</h3>
            {project.milestones.length > 0 && <span className="label tabular">{done} z {project.milestones.length}</span>}
          </div>
          {project.milestones.length ? (
            <ol className="space-y-3">
              {project.milestones.map((m) => (
                <li key={m.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${m.done ? "border-foreground bg-foreground text-background" : "border-input-border"}`} aria-hidden>
                    {m.done && <Check size={12} {...iconProps} strokeWidth={3} />}
                  </span>
                  <div>
                    <p className={m.done ? "text-muted-foreground" : ""}>{m.title}<span className="sr-only">{m.done ? " (hotovo)" : ""}</span></p>
                    {m.dueDate && <p className="font-mono text-xs tabular text-muted-foreground">{formatDay(m.dueDate)}</p>}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="border border-dashed border-line px-4 py-5 text-[15px] text-muted-foreground">Plán doplníme brzy.</p>
          )}
        </section>
        <section aria-labelledby={`inv-${project.id}`}>
          <h3 id={`inv-${project.id}`} className="mb-4 font-sans text-[19px] font-medium">Faktury</h3>
          <Invoices invoices={project.invoices} onDownload={download} />
        </section>
        <section aria-labelledby={`f-${project.id}`}>
          <h3 id={`f-${project.id}`} className="mb-4 font-sans text-[19px] font-medium">Podklady</h3>
          <Files project={project} onDownload={download} onUploaded={reload} onDelete={remove} />
        </section>
      </div>
    </article>
  );
}

function Dashboard({ me, reload, logout }: { me: Me; reload: () => void; logout: () => void }) {
  const first = me.client.name.split(" ")[0];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="t-h1">Dobrý den, {first}.</h1>
        </div>
        <button type="button" onClick={logout} className={quietButton}>
          <LogOut size={16} {...iconProps} aria-hidden /> Odhlásit
        </button>
      </div>
      <div className="mt-12 space-y-8 lg:mt-16">
        {me.projects.length ? (
          me.projects.map((p) => <ProjectCard key={p.id} project={p} reload={reload} />)
        ) : (
          <div className="border border-dashed border-line bg-card p-6 sm:p-10">
            <p className="t-h3">Projekt pro vás právě zakládáme.</p>
            <p className="mt-3 text-[17px] text-muted-foreground">Jakmile ho připravíme, uvidíte tu jeho stav, plán a faktury.</p>
          </div>
        )}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-1 border-t border-line pt-6">
        <span className="label">Dotaz k projektu?</span>
        <IndexLink n={1} href={`mailto:${helpEmail}`}>{helpEmail}</IndexLink>
        {denis.phoneHref && <IndexLink n={2} href={denis.phoneHref}>{denis.phone}</IndexLink>}
      </div>
    </>
  );
}

export function ClientZonePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "out" | "in">(() => (localStorage.getItem(CLIENT_TOKEN_KEY) ? "loading" : "out"));

  const load = useCallback(async () => {
    const token = localStorage.getItem(CLIENT_TOKEN_KEY);
    if (!token) return setState("out");
    try {
      const res = await fetch("/api/klient/me", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) {
        localStorage.removeItem(CLIENT_TOKEN_KEY);
        return setState("out");
      }
      const r = await res.json();
      if (!r.success) throw new Error();
      setMe(r.data);
      setState("in");
    } catch {
      setState((s) => (s === "in" ? s : "out"));
    }
  }, []);

  useEffect(() => void load(), [load]);

  const logout = () => {
    localStorage.removeItem(CLIENT_TOKEN_KEY);
    setMe(null);
    setState("out");
  };

  return (
    <Shell>
      {state === "loading" ? (
        <p className="label" role="status">Načítáme váš projekt</p>
      ) : state === "in" && me ? (
        <Dashboard me={me} reload={load} logout={logout} />
      ) : (
        <LoginForm />
      )}
    </Shell>
  );
}

/** /klient/prihlaseni?token=…: trades the emailed link for a session, then opens the zone. */
export function ClientLinkPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = params.get("token") ?? "";
    // keep the one-time token out of history and referrers
    window.history.replaceState(null, "", "/klient/prihlaseni");
    fetch("/api/klient/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((r) => {
        if (!r.success) throw new Error(r.error);
        localStorage.setItem(CLIENT_TOKEN_KEY, r.token);
        navigate("/klient", { replace: true });
      })
      .catch((e) => setError(e instanceof Error && e.message ? e.message : "Přihlášení se nepodařilo."));
  }, [params, navigate]);

  return (
    <Shell>
      {error ? <LoginForm notice={error} /> : (
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-2 w-2 bg-lead motion-safe:animate-pulse" />
          <p className="label" role="status">Přihlašujeme vás</p>
        </div>
      )}
    </Shell>
  );
}
