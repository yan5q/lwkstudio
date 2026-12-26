import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AdminBookings } from "./AdminBookings";
import { AdminClients } from "./AdminClients";
import { AdminOutreach } from "./AdminOutreach";
import { Markdown } from "@/components/blog/Markdown";
import { SplitButton } from "@/components/brand";
import { adminApi, adminUser, clearAdminSession, setAdminSession, adminToken, uploadAdminImages } from "@/lib/api";
import type { AdminUser, ApiBlogPost, ApiProject, CaseStudyContent, Lang, Owner, PersonId, ProjectEn } from "@/lib/contract";
import "./AdminDashboard.css";

/*
 * Internal admin for the two managing directors: projects, blog, calls, client zone,
 * the email outbox and the account. Dense and plain on purpose.
 */

/* ------------------------------------------------------------------ shared UI */

const inp = "w-full border border-input-border bg-input px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-foreground";
const btnQ = "border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:border-foreground disabled:opacity-50";
const btnP = "border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50";
const btnD = "border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground";

const fail = (e: unknown) => window.alert(e instanceof Error ? e.message : "Něco se pokazilo.");

function Field({ label, children, wide = false, hint }: { label: string; children: ReactNode; wide?: boolean; hint?: string }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2 lg:col-span-4" : ""}`}>
      <span className="label">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** URL slug with Czech diacritics stripped: "Žluťoučký kůň" -> "zlutoucky-kun". */
const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);

const PEOPLE: Record<PersonId, string> = { denis: "Denis Řezníček", ondrej: "Ondřej Jansa" };
const OWNERS: Record<Owner, string> = { denis: "Denis", ondrej: "Ondřej", studio: "Studio" };
const STATUS: Record<ApiProject["status"], string> = { COMPLETED: "Hotovo", IN_PROGRESS: "Rozpracováno", ON_HOLD: "Pozastaveno" };

const stamp = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "–";

/* ------------------------------------------------------------------ shell */

type Tab = "projects" | "outreach" | "blog" | "bookings" | "clients" | "outbox" | "account";
const TABS: { key: Tab; label: string }[] = [
  { key: "projects", label: "Projekty" },
  { key: "outreach", label: "Rozesílání" },
  { key: "blog", label: "Blog" },
  { key: "bookings", label: "Hovory" },
  { key: "clients", label: "Klienti" },
  { key: "outbox", label: "Odeslané e-maily" },
  { key: "account", label: "Účet" },
];

function AdminDashboard() {
  const [me, setMe] = useState<AdminUser | null>(adminUser());
  const [tab, setTab] = useState<Tab>(() => {
    const h = window.location.hash.slice(1) as Tab;
    return TABS.some((t) => t.key === h) ? h : "projects";
  });

  useEffect(() => {
    if (!adminToken()) {
      window.location.href = "/admin/login";
      return;
    }
    adminApi<AdminUser>("/me")
      .then((u) => {
        setMe(u);
        setAdminSession(adminToken(), u);
      })
      .catch(() => {});
  }, []);

  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  const logout = () => {
    clearAdminSession();
    window.location.href = "/admin/login";
  };

  return (
    <div className="admin min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <a href="/admin" className="font-display text-base font-semibold tracking-tight">Lowkey Studio <span className="label ml-1">admin</span></a>
          <nav className="flex flex-wrap gap-1" aria-label="Sekce">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => go(t.key)}
                className={`px-3 py-1.5 text-sm ${tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                aria-current={tab === t.key ? "page" : undefined}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            {me && <span className="text-muted-foreground">Přihlášen: <strong className="font-medium text-foreground">{me.name}</strong></span>}
            <a href="/" className="text-muted-foreground hover:text-foreground">Web ↗</a>
            <button onClick={logout} className={btnQ}>Odhlásit</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {tab === "projects" && <ProjectsTab />}
        {tab === "outreach" && <AdminOutreach />}
        {tab === "blog" && <BlogTab me={me} />}
        {tab === "bookings" && <AdminBookings />}
        {tab === "clients" && <AdminClients />}
        {tab === "outbox" && <OutboxTab />}
        {tab === "account" && <AccountTab me={me} />}
      </main>
    </div>
  );
}

export default AdminDashboard;

/* ------------------------------------------------------------------ images */

interface Img { url: string; isPrimary: boolean }

function ImagesEditor({ images, onChange }: { images: Img[]; onChange: (v: Img[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls = await uploadAdminImages(files);
      onChange([...images, ...urls.map((u, i) => ({ url: u, isPrimary: images.length === 0 && i === 0 }))]);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const move = (i: number, d: number) => {
    const next = [...images];
    const [it] = next.splice(i, 1);
    next.splice(Math.max(0, Math.min(next.length, i + d)), 0, it);
    onChange(next);
  };
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <figure key={img.url + i} className={`w-40 border ${img.isPrimary ? "border-foreground" : "border-border"} bg-background`}>
            <img src={img.url} alt="" className="aspect-[4/3] w-full object-cover" />
            <figcaption className="flex flex-wrap gap-1 p-1.5 text-xs">
              <button type="button" className={img.isPrimary ? "font-semibold" : "text-muted-foreground hover:text-foreground"}
                onClick={() => onChange(images.map((x, j) => ({ ...x, isPrimary: j === i })))}>
                {img.isPrimary ? "Hlavní" : "Nastavit hlavní"}
              </button>
              <span className="ml-auto flex gap-1">
                <button type="button" aria-label="Doleva" onClick={() => move(i, -1)}>←</button>
                <button type="button" aria-label="Doprava" onClick={() => move(i, 1)}>→</button>
                <button type="button" aria-label="Odebrat" className="text-destructive" onClick={() => {
                  const next = images.filter((_, j) => j !== i);
                  if (img.isPrimary && next[0]) next[0] = { ...next[0], isPrimary: true };
                  onChange(next);
                }}>×</button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className={`${btnQ} cursor-pointer`}>
          {busy ? "Nahrávám…" : "Nahrát obrázky"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple className="sr-only" disabled={busy}
            onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
        </label>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="nebo adresa obrázku https://…" className={`${inp} max-w-sm`} />
        <button type="button" className={btnQ} disabled={!/^https?:\/\/|^\/api\/images\//.test(url)}
          onClick={() => { onChange([...images, { url, isPrimary: images.length === 0 }]); setUrl(""); }}>Přidat</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ case study */

const emptyCase = (): CaseStudyContent => ({ problem: [], built: [], how: "", results: [] });
const paras = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function CaseStudyEditor({ value, onChange, hint }: { value: Partial<CaseStudyContent>; onChange: (v: Partial<CaseStudyContent>) => void; hint?: string }) {
  const built = value.built ?? [];
  const results = value.results ?? [];
  const set = (patch: Partial<CaseStudyContent>) => onChange({ ...value, ...patch });
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {hint && <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">{hint}</p>}
      <Field label="Výchozí situace" wide hint="Odstavce oddělte prázdným řádkem.">
        <textarea rows={4} className={inp} value={(value.problem ?? []).join("\n\n")} onChange={(e) => set({ problem: paras(e.target.value) })} />
      </Field>
      <div className="sm:col-span-2 lg:col-span-4">
        <span className="label">Co vzniklo</span>
        <div className="mt-1 space-y-2">
          {built.map((b, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[14rem_1fr_auto]">
              <input className={inp} placeholder="Název části" value={b.title} onChange={(e) => set({ built: built.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
              <input className={inp} placeholder="Popis" value={b.text} onChange={(e) => set({ built: built.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
              <button type="button" className={btnQ} onClick={() => set({ built: built.filter((_, j) => j !== i) })}>Odebrat</button>
            </div>
          ))}
          <button type="button" className={btnQ} onClick={() => set({ built: [...built, { title: "", text: "" }] })}>+ Část</button>
        </div>
      </div>
      <Field label="Jak to funguje" wide>
        <textarea rows={3} className={inp} value={value.how ?? ""} onChange={(e) => set({ how: e.target.value })} />
      </Field>
      <div className="sm:col-span-2 lg:col-span-4">
        <span className="label">Výsledky (jen doložitelná fakta)</span>
        <div className="mt-1 space-y-2">
          {results.map((r, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[10rem_1fr_auto]">
              <input className={inp} placeholder="Údaj" value={r.value} onChange={(e) => set({ results: results.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
              <input className={inp} placeholder="Co znamená" value={r.label} onChange={(e) => set({ results: results.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              <button type="button" className={btnQ} onClick={() => set({ results: results.filter((_, j) => j !== i) })}>Odebrat</button>
            </div>
          ))}
          <button type="button" className={btnQ} onClick={() => set({ results: [...results, { value: "", label: "" }] })}>+ Výsledek</button>
        </div>
      </div>
      <Field label="Poznámka (např. prototyp)" wide>
        <input className={inp} value={value.note ?? ""} onChange={(e) => set({ note: e.target.value || undefined })} />
      </Field>
      <Field label="Citace klienta" wide hint="Jen skutečná citace, kterou klient napsal.">
        <div className="grid gap-2 sm:grid-cols-[1fr_12rem_12rem]">
          <input className={inp} placeholder="Text" value={value.quote?.text ?? ""} onChange={(e) => set({ quote: { name: "", role: "", ...value.quote, text: e.target.value } })} />
          <input className={inp} placeholder="Jméno" value={value.quote?.name ?? ""} onChange={(e) => set({ quote: { text: "", role: "", ...value.quote, name: e.target.value } })} />
          <input className={inp} placeholder="Role" value={value.quote?.role ?? ""} onChange={(e) => set({ quote: { text: "", name: "", ...value.quote, role: e.target.value } })} />
        </div>
      </Field>
    </div>
  );
}

/* ------------------------------------------------------------------ projects */

type AdminProject = ApiProject & { published: boolean; aiPrompt: string | null };

interface ProjectForm {
  id?: string;
  title: string;
  slug: string;
  slugTouched: boolean;
  owner: Owner;
  status: ApiProject["status"];
  published: boolean;
  featured: boolean;
  order: string;
  category: string;
  client: string;
  field: string;
  year: string;
  role: string;
  websiteUrl: string;
  technologies: string;
  summary: string;
  description: string;
  aiPrompt: string;
  caseStudy: Partial<CaseStudyContent>;
  en: ProjectEn;
  images: Img[];
}

const toForm = (p?: AdminProject, nextOrder = 0): ProjectForm => ({
  id: p?.id,
  title: p?.title ?? "",
  slug: p?.slug ?? "",
  slugTouched: !!p,
  owner: p?.owner ?? "studio",
  status: p?.status ?? "COMPLETED",
  published: p?.published ?? true,
  featured: p?.featured ?? false,
  order: String(p?.order ?? nextOrder),
  category: p?.category ?? "",
  client: p?.client ?? "",
  field: p?.field ?? "",
  year: p?.year ?? String(new Date().getFullYear()),
  role: p?.role ?? "",
  websiteUrl: p?.websiteUrl ?? "",
  technologies: (p?.technologies ?? []).join(", "),
  summary: p?.summary ?? "",
  description: p?.description ?? "",
  aiPrompt: p?.aiPrompt ?? "",
  caseStudy: p?.caseStudy ?? emptyCase(),
  en: p?.en ?? {},
  images: (p?.images ?? []).map((i) => ({ url: i.url, isPrimary: (i as { isPrimary?: boolean }).isPrimary ?? false })),
});

function ProjectsTab() {
  const [list, setList] = useState<AdminProject[] | null>(null);
  const [form, setForm] = useState<ProjectForm | null>(null);
  const load = useCallback(() => adminApi<AdminProject[]>("/projects").then(setList).catch(fail), []);
  useEffect(() => void load(), [load]);

  const seed = async () => {
    try {
      const r = await adminApi<{ inserted: number }>("/seed", "POST");
      window.alert(`Vloženo projektů: ${r.inserted}`);
      load();
    } catch (e) {
      fail(e);
    }
  };

  const remove = async (p: AdminProject) => {
    if (!window.confirm(`Smazat projekt „${p.title}“? Nejde to vrátit.`)) return;
    try {
      await adminApi(`/projects/${p.id}`, "DELETE");
      if (form?.id === p.id) setForm(null);
      load();
    } catch (e) {
      fail(e);
    }
  };

  if (form) return <ProjectEditor initial={form} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />;

  const nextOrder = (list ?? []).reduce((m, p) => Math.max(m, p.order), 0) + 1;
  return (
    <Section title="Projekty" aside={<button className={btnP} onClick={() => setForm(toForm(undefined, nextOrder))}>+ Nový projekt</button>}>
      <p className="mb-4 text-sm text-muted-foreground">Na webu jsou jen projekty se stavem <em>Hotovo</em> a zaškrtnutým <em>Na webu</em>, v pořadí podle čísla.</p>
      {!list ? (
        <p className="text-sm text-muted-foreground">Načítám…</p>
      ) : !list.length ? (
        <div className="text-sm">
          <p className="text-muted-foreground">Zatím žádné projekty.</p>
          <button className={`${btnQ} mt-3`} onClick={seed}>Vložit výchozí portfolio (Denis + Ondřej)</button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                {["#", "", "Název", "Kdo", "Klient / obor", "Rok", "Stav", "Na webu", "Slug", ""].map((h, i) => <th key={i} className="label px-2 py-2 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-border align-middle hover:bg-secondary">
                  <td className="px-2 py-2 tabular text-muted-foreground">{p.order}</td>
                  <td className="px-2 py-2">{p.imageUrl ? <img src={p.imageUrl} alt="" className="h-9 w-12 object-cover" /> : <span className="block h-9 w-12 bg-muted" />}</td>
                  <td className="px-2 py-2 font-medium">{p.title}{p.featured && <span className="label ml-2 label-num">doporučený</span>}</td>
                  <td className="px-2 py-2">{OWNERS[p.owner]}</td>
                  <td className="px-2 py-2 text-muted-foreground">{[p.client, p.field].filter(Boolean).join(" · ")}</td>
                  <td className="px-2 py-2 tabular">{p.year}</td>
                  <td className="px-2 py-2">{STATUS[p.status]}</td>
                  <td className="px-2 py-2">{p.published ? "ano" : "ne"}</td>
                  <td className="px-2 py-2 font-mono text-xs text-muted-foreground">{p.slug}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-right">
                    <button className={btnQ} onClick={() => setForm(toForm(p))}>Upravit</button>{" "}
                    <button className={btnD} onClick={() => remove(p)}>Smazat</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}

function ProjectEditor({ initial, onClose, onSaved }: { initial: ProjectForm; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<ProjectForm>) => setF((x) => ({ ...x, ...patch }));
  const setEn = (patch: Partial<ProjectEn>) => setF((x) => ({ ...x, en: { ...x.en, ...patch } }));
  const text = (k: keyof ProjectForm) => ({ value: f[k] as string, onChange: (e: { target: { value: string } }) => set({ [k]: e.target.value } as Partial<ProjectForm>) });
  const enText = (k: "title" | "category" | "description" | "summary" | "field" | "role") => ({
    value: f.en[k] ?? "",
    onChange: (e: { target: { value: string } }) => setEn({ [k]: e.target.value || undefined }),
  });

  const save = async () => {
    if (!f.title.trim()) return window.alert("Vyplňte název.");
    setSaving(true);
    const body = {
      title: f.title,
      slug: f.slug || slugify(f.title),
      owner: f.owner,
      status: f.status,
      published: f.published,
      featured: f.featured,
      order: Number(f.order) || 0,
      category: f.category,
      client: f.client,
      field: f.field,
      year: f.year,
      role: f.role,
      websiteUrl: f.websiteUrl || null,
      technologies: f.technologies,
      summary: f.summary,
      description: f.description,
      aiPrompt: f.aiPrompt || null,
      caseStudy: f.caseStudy,
      en: f.en,
      images: f.images.map((i, order) => ({ url: i.url, isPrimary: i.isPrimary, order })),
    };
    try {
      await adminApi(f.id ? `/projects/${f.id}` : "/projects", f.id ? "PUT" : "POST", body);
      onSaved();
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button className={btnQ} onClick={onClose}>← Projekty</button>
        <h1 className="font-display text-xl font-semibold tracking-tight">{f.id ? f.title || "Projekt" : "Nový projekt"}</h1>
        <div className="ml-auto">
          <SplitButton onClick={save} disabled={saving}>{saving ? "Ukládám…" : "Uložit projekt"}</SplitButton>
        </div>
      </div>

      <Section title="Základ">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Název">
            <input className={inp} value={f.title} onChange={(e) => set({ title: e.target.value, ...(f.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
          </Field>
          <Field label="Slug (adresa)" hint={`/project/${f.slug || slugify(f.title) || "…"}`}>
            <input className={`${inp} font-mono`} value={f.slug} onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })} />
          </Field>
          <Field label="Kdo projekt dělal">
            <select className={inp} value={f.owner} onChange={(e) => set({ owner: e.target.value as Owner })}>
              <option value="studio">Studio (oba)</option>
              <option value="denis">Denis</option>
              <option value="ondrej">Ondřej</option>
            </select>
          </Field>
          <Field label="Stav">
            <select className={inp} value={f.status} onChange={(e) => set({ status: e.target.value as ApiProject["status"] })}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Kategorie" hint="Web, Webová aplikace, Mobilní aplikace, Automatizace…"><input className={inp} {...text("category")} /></Field>
          <Field label="Klient"><input className={inp} {...text("client")} /></Field>
          <Field label="Obor"><input className={inp} {...text("field")} /></Field>
          <Field label="Rok"><input className={inp} {...text("year")} /></Field>
          <Field label="Naše role"><input className={inp} {...text("role")} /></Field>
          <Field label="Web projektu"><input className={inp} placeholder="https://…" {...text("websiteUrl")} /></Field>
          <Field label="Technologie" hint="Oddělené čárkou."><input className={inp} {...text("technologies")} /></Field>
          <Field label="Pořadí"><input type="number" className={inp} {...text("order")} /></Field>
          <div className="flex flex-wrap items-end gap-5 sm:col-span-2 lg:col-span-4">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => set({ published: e.target.checked })} /> Na webu</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={(e) => set({ featured: e.target.checked })} /> Doporučený</label>
          </div>
          <Field label="Shrnutí (jedna věta pod nadpisem)" wide><input className={inp} {...text("summary")} /></Field>
          <Field label="Popis" wide><textarea rows={4} className={inp} {...text("description")} /></Field>
          <Field label="Interní poznámka (na web se nedostane)" wide><textarea rows={2} className={inp} {...text("aiPrompt")} /></Field>
        </div>
      </Section>

      <Section title="Obrázky"><ImagesEditor images={f.images} onChange={(images) => set({ images })} /></Section>

      <Section title="Případová studie">
        <CaseStudyEditor value={f.caseStudy} onChange={(caseStudy) => set({ caseStudy })} />
      </Section>

      <Section title="Anglická verze" aside={<span className="label">prázdné pole = použije se čeština</span>}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Title"><input className={inp} {...enText("title")} /></Field>
          <Field label="Category"><input className={inp} {...enText("category")} /></Field>
          <Field label="Field"><input className={inp} {...enText("field")} /></Field>
          <Field label="Role"><input className={inp} {...enText("role")} /></Field>
          <Field label="Summary" wide><input className={inp} {...enText("summary")} /></Field>
          <Field label="Description" wide><textarea rows={3} className={inp} {...enText("description")} /></Field>
        </div>
        <h3 className="label mt-6 mb-3">Case study (EN)</h3>
        <CaseStudyEditor value={f.en.caseStudy ?? {}} onChange={(caseStudy) => setEn({ caseStudy })} hint="Leave parts empty to show the Czech text." />
      </Section>

      <div className="flex justify-end gap-3">
        <button className={btnQ} onClick={onClose}>Zrušit</button>
        <SplitButton onClick={save} disabled={saving}>{saving ? "Ukládám…" : "Uložit projekt"}</SplitButton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ blog */

interface PostForm {
  id?: string;
  title: string;
  slug: string;
  slugTouched: boolean;
  lang: Lang;
  author: PersonId;
  excerpt: string;
  body: string;
  coverImageUrl: string;
  tags: string;
  status: ApiBlogPost["status"];
}

const toPostForm = (p: ApiBlogPost | undefined, me: AdminUser | null): PostForm => ({
  id: p?.id,
  title: p?.title ?? "",
  slug: p?.slug ?? "",
  slugTouched: !!p,
  lang: p?.lang ?? "cs",
  author: p?.author ?? me?.person ?? "denis",
  excerpt: p?.excerpt ?? "",
  body: p?.body ?? "",
  coverImageUrl: p?.coverImageUrl ?? "",
  tags: (p?.tags ?? []).join(", "),
  status: p?.status ?? "draft",
});

function BlogTab({ me }: { me: AdminUser | null }) {
  const [list, setList] = useState<ApiBlogPost[] | null>(null);
  const [form, setForm] = useState<PostForm | null>(null);
  const load = useCallback(() => adminApi<ApiBlogPost[]>("/blog").then(setList).catch(fail), []);
  useEffect(() => void load(), [load]);

  if (form) return <PostEditor initial={form} onClose={() => { setForm(null); load(); }} />;

  return (
    <Section title="Blog" aside={<button className={btnP} onClick={() => setForm(toPostForm(undefined, me))}>+ Nový článek</button>}>
      {!list ? (
        <p className="text-sm text-muted-foreground">Načítám…</p>
      ) : !list.length ? (
        <p className="text-sm text-muted-foreground">Zatím žádné články.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                {["Název", "Jazyk", "Autor", "Stav", "Publikováno", "Upraveno", "Čtení", ""].map((h, i) => <th key={i} className="label px-2 py-2 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-border hover:bg-secondary">
                  <td className="px-2 py-2">
                    <button className="text-left font-medium hover:underline" onClick={() => setForm(toPostForm(p, me))}>{p.title}</button>
                    <span className="block font-mono text-xs text-muted-foreground">{p.slug}</span>
                  </td>
                  <td className="px-2 py-2 uppercase">{p.lang}</td>
                  <td className="px-2 py-2">{PEOPLE[p.author]}</td>
                  <td className="px-2 py-2">{p.status === "published" ? <span className="text-positive">publikováno</span> : <span className="text-muted-foreground">koncept</span>}</td>
                  <td className="px-2 py-2 tabular">{stamp(p.publishedAt)}</td>
                  <td className="px-2 py-2 tabular">{stamp(p.updatedAt)}</td>
                  <td className="px-2 py-2 tabular">{p.readingMinutes} min</td>
                  <td className="px-2 py-2 text-right">
                    {p.status === "published" && (
                      <a className={btnQ} href={`${p.lang === "en" ? "/en" : ""}/blog/${p.slug}`} target="_blank" rel="noreferrer">Zobrazit</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}

const wordsToMinutes = (s: string) => Math.max(1, Math.round(s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length / 200));

function PostEditor({ initial, onClose }: { initial: PostForm; onClose: () => void }) {
  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<PostForm>) => setF((x) => ({ ...x, ...patch }));
  const minutes = useMemo(() => wordsToMinutes(f.body), [f.body]);

  const save = async (status?: PostForm["status"]) => {
    if (!f.title.trim()) return window.alert("Vyplňte název.");
    setSaving(true);
    try {
      const body = {
        title: f.title,
        slug: f.slug || slugify(f.title),
        lang: f.lang,
        author: f.author,
        excerpt: f.excerpt,
        body: f.body,
        coverImageUrl: f.coverImageUrl || null,
        tags: f.tags,
        status: status ?? f.status,
      };
      const saved = await adminApi<ApiBlogPost>(f.id ? `/blog/${f.id}` : "/blog", f.id ? "PUT" : "POST", body);
      setF((x) => ({ ...x, id: saved.id, slug: saved.slug, status: saved.status, slugTouched: true }));
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!f.id || !window.confirm(`Smazat článek „${f.title}“? Nejde to vrátit.`)) return;
    try {
      await adminApi(`/blog/${f.id}`, "DELETE");
      onClose();
    } catch (e) {
      fail(e);
    }
  };

  const cover = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const [url] = await uploadAdminImages([files[0]]);
      set({ coverImageUrl: url });
    } catch (e) {
      fail(e);
    } finally {
      setUploading(false);
    }
  };

  const published = f.status === "published";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button className={btnQ} onClick={onClose}>← Blog</button>
        <h1 className="font-display text-xl font-semibold tracking-tight">{f.id ? f.title || "Článek" : "Nový článek"}</h1>
        <span className={`label ${published ? "text-positive" : ""}`}>{published ? "publikováno" : "koncept"}</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {f.id && <button className={btnD} onClick={remove}>Smazat</button>}
          <button className={btnQ} disabled={saving} onClick={() => save()}>{published ? "Uložit" : "Uložit koncept"}</button>
          {published ? (
            <button className={btnQ} disabled={saving} onClick={() => save("draft")}>Stáhnout z webu</button>
          ) : (
            <SplitButton onClick={() => save("published")} disabled={saving}>Publikovat</SplitButton>
          )}
        </div>
      </div>

      <Section title="Článek">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Název" wide>
            <input className={inp} value={f.title} onChange={(e) => set({ title: e.target.value, ...(f.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
          </Field>
          <Field label="Slug" hint={`${f.lang === "en" ? "/en" : ""}/blog/${f.slug || "…"}`}>
            <input className={`${inp} font-mono`} value={f.slug} onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })} />
          </Field>
          <Field label="Jazyk">
            <select className={inp} value={f.lang} onChange={(e) => set({ lang: e.target.value as Lang })}>
              <option value="cs">Čeština</option>
              <option value="en">English</option>
            </select>
          </Field>
          <Field label="Autor">
            <select className={inp} value={f.author} onChange={(e) => set({ author: e.target.value as PersonId })}>
              {Object.entries(PEOPLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Štítky" hint="Oddělené čárkou."><input className={inp} value={f.tags} onChange={(e) => set({ tags: e.target.value })} /></Field>
          <Field label="Perex" wide hint="Krátké shrnutí pro výpis a náhled ve vyhledávači.">
            <textarea rows={2} className={inp} value={f.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
          </Field>
          <div className="sm:col-span-2 lg:col-span-4">
            <span className="label">Titulní obrázek</span>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              {f.coverImageUrl && <img src={f.coverImageUrl} alt="" className="h-20 w-32 border border-border object-cover" />}
              <label className={`${btnQ} cursor-pointer`}>
                {uploading ? "Nahrávám…" : f.coverImageUrl ? "Vyměnit" : "Nahrát"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={uploading}
                  onChange={(e) => { void cover(e.target.files); e.target.value = ""; }} />
              </label>
              {f.coverImageUrl && <button className={btnQ} onClick={() => set({ coverImageUrl: "" })}>Odebrat</button>}
            </div>
          </div>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Text (Markdown)" aside={<span className="label tabular">{minutes} min čtení</span>}>
          <textarea
            className={`${inp} min-h-[60vh] font-mono text-[13px] leading-relaxed`}
            value={f.body}
            onChange={(e) => set({ body: e.target.value })}
            placeholder={"## Nadpis\n\nOdstavec s **tučným** textem a [odkazem](https://lwkstudio.com).\n\n- odrážka\n- odrážka"}
          />
        </Section>
        <Section title="Náhled">
          <div className="max-h-[70vh] overflow-y-auto">
            {f.title && <h1 className="mb-4 font-display text-2xl font-semibold tracking-tight">{f.title}</h1>}
            {f.body ? <Markdown source={f.body} /> : <p className="text-sm text-muted-foreground">Náhled se objeví, až začnete psát.</p>}
          </div>
        </Section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ outbox */

interface MailRow {
  id: string;
  to: string;
  subject: string;
  replyTo: string | null;
  status: "outbox" | "sent" | "failed";
  error: string | null;
  attachments: { filename: string; contentType: string; size: number }[] | null;
  createdAt: string;
  text?: string;
  html?: string;
}

/** Plain text with URLs clickable (login links in local development). */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>"]+)/g);
  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed">
      {parts.map((p, i) => (i % 2 ? <a key={i} href={p} target="_blank" rel="noreferrer" className="text-accent-ink underline">{p}</a> : p))}
    </pre>
  );
}

function OutboxTab() {
  const [list, setList] = useState<MailRow[] | null>(null);
  const [open, setOpen] = useState<MailRow | null>(null);
  const [view, setView] = useState<"html" | "text">("html");
  const load = useCallback(() => adminApi<MailRow[]>("/outbox").then(setList).catch(fail), []);
  useEffect(() => void load(), [load]);

  const show = async (id: string) => {
    try {
      setOpen(await adminApi<MailRow>(`/outbox/${id}`));
    } catch (e) {
      fail(e);
    }
  };
  const remove = async (id: string) => {
    await adminApi(`/outbox/${id}`, "DELETE").catch(fail);
    if (open?.id === id) setOpen(null);
    load();
  };

  const statusLabel = { outbox: "jen uloženo", sent: "odesláno", failed: "chyba" } as const;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <Section title="Odeslané e-maily" aside={<button className={btnQ} onClick={load}>Obnovit</button>}>
        <p className="mb-3 text-xs text-muted-foreground">
          Každý e-mail, který web pošle. Lokálně (MAIL_DRIVER=outbox) se nic neodesílá, e-maily jsou jen tady,
          včetně přihlašovacích odkazů do klientské zóny.
        </p>
        {!list ? (
          <p className="text-sm text-muted-foreground">Načítám…</p>
        ) : !list.length ? (
          <p className="text-sm text-muted-foreground">Zatím nic.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {list.map((m) => (
              <li key={m.id}>
                <button onClick={() => show(m.id)} className={`block w-full px-2 py-2 text-left text-sm hover:bg-secondary ${open?.id === m.id ? "bg-secondary" : ""}`}>
                  <span className="flex justify-between gap-2">
                    <span className="truncate font-medium">{m.subject}</span>
                    <span className={`label shrink-0 ${m.status === "failed" ? "text-destructive" : ""}`}>{statusLabel[m.status]}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{stamp(m.createdAt)} · {m.to}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title={open ? open.subject : "Detail"} aside={open && (
        <div className="flex gap-2">
          <button className={view === "html" ? btnP : btnQ} onClick={() => setView("html")}>HTML</button>
          <button className={view === "text" ? btnP : btnQ} onClick={() => setView("text")}>Text</button>
          <button className={btnD} onClick={() => remove(open.id)}>Smazat</button>
        </div>
      )}>
        {!open ? (
          <p className="text-sm text-muted-foreground">Vyberte e-mail vlevo.</p>
        ) : (
          <div className="space-y-3">
            <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="label">Komu</dt><dd>{open.to}</dd>
              {open.replyTo && (<><dt className="label">Odpověď</dt><dd>{open.replyTo}</dd></>)}
              <dt className="label">Kdy</dt><dd>{stamp(open.createdAt)}</dd>
              <dt className="label">Stav</dt><dd>{statusLabel[open.status]}{open.error ? `: ${open.error}` : ""}</dd>
              {!!open.attachments?.length && (<><dt className="label">Přílohy</dt><dd>{open.attachments.map((a) => `${a.filename} (${Math.ceil(a.size / 1024)} kB)`).join(", ")}</dd></>)}
            </dl>
            {view === "html" ? (
              <iframe title="Náhled e-mailu" sandbox="" srcDoc={open.html} className="h-[65vh] w-full border border-border bg-white" />
            ) : (
              <div className="border border-border bg-background p-3"><Linked text={open.text ?? ""} /></div>
            )}
          </div>
        )}
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------------ account */

function AccountTab({ me }: { me: AdminUser | null }) {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => void adminApi<AdminUser[]>("/admins").then(setAdmins).catch(() => {}), []);

  const change = async () => {
    setMsg("");
    try {
      const r = await adminApi<{ token: string }>("/password", "POST", { currentPassword: current, newPassword: next });
      setAdminSession(r.token, me ?? undefined);
      setCurrent("");
      setNext("");
      setMsg("Heslo je změněné. Ostatní přihlášení byla ukončena.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Nepodařilo se.");
    }
  };

  const logoutAll = async () => {
    if (!window.confirm("Odhlásit vás na všech zařízeních, včetně tohoto?")) return;
    await adminApi("/logout-all", "POST").catch(fail);
    clearAdminSession();
    window.location.href = "/admin/login";
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Můj účet">
        {me && (
          <dl className="mb-5 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
            <dt className="label">Jméno</dt><dd>{me.name}</dd>
            <dt className="label">E-mail</dt><dd>{me.email}</dd>
          </dl>
        )}
        <div className="grid max-w-md gap-3">
          <Field label="Současné heslo"><input type="password" autoComplete="current-password" className={inp} value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
          <Field label="Nové heslo (aspoň 12 znaků)"><input type="password" autoComplete="new-password" className={inp} value={next} onChange={(e) => setNext(e.target.value)} /></Field>
          <div className="flex flex-wrap gap-2">
            <button className={btnP} disabled={!current || next.length < 12} onClick={change}>Změnit heslo</button>
            <button className={btnQ} onClick={logoutAll}>Odhlásit všude</button>
          </div>
          {msg && <p className="text-sm">{msg}</p>}
        </div>
      </Section>
      <Section title="Administrátoři">
        <ul className="divide-y divide-border text-sm">
          {admins.map((a) => <li key={a.id} className="py-2"><span className="font-medium">{a.name}</span> <span className="text-muted-foreground">· {a.email}</span></li>)}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">Nový účet nebo nové heslo: <code className="font-mono">npm run admin:create</code> (viz ADMIN_SETUP.md).</p>
      </Section>
    </div>
  );
}
