// Shared bits of the client zone (/klient) and its admin section.

export type Stage = "brief" | "design" | "build" | "review" | "live" | "paused";

export const STAGES: { key: Stage; label: string }[] = [
  { key: "brief", label: "Zadání" },
  { key: "design", label: "Návrh" },
  { key: "build", label: "Vývoj" },
  { key: "review", label: "Testování" },
  { key: "live", label: "Spuštěno" },
];
export const stageLabel = (s: Stage) => (s === "paused" ? "Pozastaveno" : STAGES.find((x) => x.key === s)?.label ?? s);

export interface Milestone {
  id: string;
  title: string;
  dueDate: string | null;
  done: boolean;
  order: number;
}

export interface Invoice {
  id: string;
  number: string;
  label: string;
  amountHal: number;
  issuedOn: string;
  dueOn: string | null;
  status: "unpaid" | "paid" | "cancelled";
  url: string;
  fileId: string | null;
}

export interface SharedFile {
  id: string;
  name: string;
  url: string;
  isUpload: boolean;
  mimeType: string;
  size: number;
  uploadedBy: "admin" | "client";
  createdAt: string;
}

export interface ClientProject {
  id: string;
  title: string;
  stage: Stage;
  summary: string;
  nextStep: string;
  nextStepOwner: "me" | "client";
  previewUrl: string;
  updatedAt: string;
  milestones: Milestone[];
  invoices: Invoice[];
  files: SharedFile[];
}

const czk = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const formatCzk = (hal: number) => czk.format(hal / 100);

const dayFmt = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
/** "2026-12-18" as "18. 12. 2026" */
export const formatDay = (iso: string | null) => (iso ? dayFmt.format(new Date(`${iso}T00:00:00Z`)) : "");
const stampFmt = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Prague" });
export const formatStamp = (iso: string) => stampFmt.format(new Date(iso));

export const todayIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" });

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} kB` : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

export const invoiceState = (inv: Invoice): { label: string; tone: "ok" | "warn" | "late" | "off" } => {
  if (inv.status === "paid") return { label: "Zaplaceno", tone: "ok" };
  if (inv.status === "cancelled") return { label: "Stornováno", tone: "off" };
  if (inv.dueOn && inv.dueOn < todayIso()) return { label: "Po splatnosti", tone: "late" };
  return { label: "K úhradě", tone: "warn" };
};

/** Download a protected file: the API wants a bearer token, so a plain link won't do. */
export async function downloadFile(url: string, token: string, name: string) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error("Soubor se nepodařilo stáhnout.");
  const blob = await res.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

export const CLIENT_TOKEN_KEY = "clientToken";
