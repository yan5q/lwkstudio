import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { Rebus, SplitButton, TicksButton, iconProps, container } from "@/components/brand";
import { PageHero, inputClass } from "@/components/landing";
import type { AuditSceneData } from "@/components/three/toolScenes";
import { metaForPath } from "@/data/pages";
import { SCORE_LABELS, scoreState, type AuditResult, type AuditScores, type CheckState } from "@/lib/audit";

const STEPS = ["Načítáme stránku", "Měříme rychlost na mobilu", "Kontrolujeme, jak se web zobrazí na telefonu", "Procházíme SEO a přístupnost", "Skládáme výsledky"];
const ORDER: (keyof AuditScores)[] = ["performance", "seo", "accessibility", "bestPractices"];

const stateText: Record<CheckState, string> = { good: "text-positive", warn: "text-accent-text", bad: "text-destructive" };
const stateFill: Record<CheckState, string> = { good: "var(--positive)", warn: "var(--apricot)", bad: "var(--tomato-deep)" };
const stateLabel: Record<CheckState, string> = { good: "v pořádku", warn: "stojí za úpravu", bad: "problém" };

function StateIcon({ state }: { state: CheckState }) {
  const Icon = state === "good" ? Check : state === "warn" ? AlertTriangle : X;
  return <Icon size={16} {...iconProps} className={`mt-1 shrink-0 ${stateText[state]}`} aria-label={stateLabel[state]} />;
}

/** One score: the number in mono, a square bar under it, the state in words. */
function Meter({ label, score }: { label: string; score: number | null }) {
  const st = scoreState(score);
  return (
    <div className="border-t border-foreground pt-4">
      <p className="label">{label}</p>
      <p className="mt-3 font-mono text-4xl font-medium tracking-[-0.02em] tabular-nums text-foreground sm:text-5xl">
        {score ?? "–"}
        <span className="sr-only">{score == null ? " nezměřeno" : " ze 100"}</span>
      </p>
      <div className="mt-4 h-2 w-full bg-muted" aria-hidden="true">
        {score != null && <div className="h-full" style={{ width: `${score}%`, background: stateFill[st] }} />}
      </div>
      <p className={`label mt-2 ${score == null ? "" : stateText[st]}`}>{score == null ? "nezměřeno" : stateLabel[st]}</p>
    </div>
  );
}

export function AuditPage() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [step, setStep] = useState(0);
  const [shot, setShot] = useState<HTMLImageElement | null>(null);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [mail, setMail] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [mailError, setMailError] = useState("");
  const resultRef = useRef<HTMLHeadingElement>(null);

  // the loading steps advance on a timer: PageSpeed gives no progress, the run takes 20 to 40 s
  useEffect(() => {
    if (status !== "loading") return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 6000);
    return () => clearInterval(t);
  }, [status]);

  // decode the screenshot before handing it to the 3D phone
  useEffect(() => {
    setShot(null);
    if (!result?.screenshot) return;
    const img = new Image();
    img.onload = () => setShot(img);
    img.src = result.screenshot;
  }, [result?.screenshot]);

  const sceneData = useMemo<AuditSceneData>(
    () => ({
      phase: status === "loading" ? "loading" : status === "done" ? "done" : "idle",
      screenshot: shot,
      scores: ORDER.map((k) => result?.scores[k] ?? null),
    }),
    [status, shot, result],
  );

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || status === "loading") return;
    setStatus("loading");
    setError("");
    setMail("idle");
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const r = await res.json().catch(() => ({}));
      if (!r.success) throw new Error(r.error || "Audit se nepodařil. Zkuste to prosím znovu.");
      setResult(r.data as AuditResult);
      setStatus("done");
      requestAnimationFrame(() => {
        const el = resultRef.current;
        if (!el) return;
        el.focus({ preventScroll: true });
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Audit se nepodařil.");
    }
  };

  const sendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setMail("sending");
    setMailError("");
    try {
      const res = await fetch("/api/audit/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: result.id, email, website: honeypot }),
      });
      const r = await res.json().catch(() => ({}));
      if (!r.success) throw new Error(r.error || "E-mail se nepodařilo odeslat.");
      setMail("sent");
    } catch (err) {
      setMail("error");
      setMailError(err instanceof Error ? err.message : "E-mail se nepodařilo odeslat.");
    }
  };

  const host = result ? new URL(result.finalUrl).hostname.replace(/^www\./, "") : "";
  const failing = result ? result.checks.filter((c) => c.state !== "good").length + result.issues.length : 0;

  const meta = metaForPath("/audit-webu")!;

  return (
    <>
      <Navbar />
      <SEO
        rawTitle
        title={meta.title}
        description={meta.description}
        keywords="audit webu zdarma, test rychlosti webu, kontrola SEO, web na mobilu, PageSpeed"
        ogImage={meta.ogImage}
        jsonLd={meta.jsonLd}
      />
      <main className="min-h-screen">
        <PageHero
          title={<>Audit <Rebus fill="tomato" icon="sparkle" /> webu zdarma</>}
          intro="Zadejte adresu a za půl minuty uvidíte, jak rychlý je váš web na mobilu, jak vypadá na telefonu a co mu chybí pro Google."
          aside={<Scene3D variant="audit" progress={1} data={sceneData} className="h-64 sm:h-80 lg:h-[28rem]" />}
        >
          <form data-reveal onSubmit={run} className="mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
            <label htmlFor="audit-url" className="sr-only">Adresa webu</label>
            <input
              id="audit-url"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="mojefirma.cz"
              className={inputClass}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <SplitButton type="submit" disabled={status === "loading"} className="shrink-0">
              {status === "loading" ? "Měříme" : "Spustit audit"}
            </SplitButton>
          </form>
          <div className="mt-4 min-h-6 max-w-xl" aria-live="polite">
            {status === "loading" ? (
              <p className="text-foreground">{STEPS[step]}… <span className="label normal-case">Trvá to 20 až 40 sekund.</span></p>
            ) : status === "error" ? (
              <p className="text-destructive" role="alert">{error}</p>
            ) : (
              <p className="label normal-case">Měří se jako na mobilu, přes Google PageSpeed. Nic neinstalujete.</p>
            )}
          </div>
        </PageHero>

        {result && status !== "loading" && (
          <section className="border-t border-line pb-16 pt-14 sm:pb-[104px] sm:pt-[104px]" aria-labelledby="audit-results">
            <div className={container}>
              <h2 id="audit-results" ref={resultRef} tabIndex={-1} className="t-h2 scroll- text-foreground focus:outline-none">
                Výsledky pro {host}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {failing ? `Našli jsme ${failing} ${failing === 1 ? "věc, která stojí" : failing < 5 ? "věci, které stojí" : "věcí, které stojí"} za opravu.` : "Audit nenašel nic zásadního. Pěkná práce."}
                {" "}<span className="font-mono text-[15px] tabular-nums">Měřeno {new Date(result.at).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}.</span>
              </p>

              {result.lighthouse ? (
                <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
                  {ORDER.map((k) => <Meter key={k} label={SCORE_LABELS[k]} score={result.scores[k]} />)}
                </div>
              ) : (
                <p className="mt-8 max-w-2xl border border-line bg-card px-5 py-4 text-muted-foreground">
                  Měření rychlosti od Googlu teď neodpovědělo, takže níže je jen základní kontrola. Zkuste audit za pár minut znovu.
                </p>
              )}

              <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-6">
                <div className="lg:pr-10">
                  {result.metrics.length > 0 && (
                    <section aria-labelledby="audit-speed">
                      <h3 id="audit-speed" className="t-h3 text-foreground">Rychlost na mobilu</h3>
                      <ul className="mt-6 divide-y divide-line border-y border-line">
                        {result.metrics.map((m) => (
                          <li key={m.id} className="flex items-start justify-between gap-4 py-3.5">
                            <span className="flex gap-3 text-foreground"><StateIcon state={m.state} />{m.label}</span>
                            <span className="shrink-0 font-mono text-[15px] tabular-nums text-foreground">{m.value}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {result.issues.length > 0 && (
                    <section aria-labelledby="audit-fix" className="mt-12">
                      <h3 id="audit-fix" className="t-h3 text-foreground">Co bychom opravili jako první</h3>
                      <ol className="mt-6 border-b border-line">
                        {result.issues.map((i, n) => (
                          <li key={i.title} className="flex gap-4 border-t border-line py-3.5 text-foreground">
                            <span className="shrink-0 font-mono text-[13px] tabular-nums text-accent-text">[{String(n + 1).padStart(2, "0")}]</span>
                            <span>
                              {i.title}
                              {i.savings && <span className="font-mono text-sm tabular-nums text-muted-foreground"> · {i.savings}</span>}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}
                </div>

                {result.checks.length > 0 && (
                  <section aria-labelledby="audit-basics">
                    <h3 id="audit-basics" className="t-h3 text-foreground">Základy pro Google a mobil</h3>
                    <ul className="mt-6 divide-y divide-line border-y border-line">
                      {result.checks.map((c) => (
                        <li key={c.id} className="flex gap-3 py-3.5">
                          <StateIcon state={c.state} />
                          <span>
                            <span className="block text-foreground">{c.label}</span>
                            <span className="block text-[15px] text-muted-foreground">{c.detail}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <div className="mt-16 grid grid-cols-1 border border-line bg-card lg:grid-cols-2">
                <div className="p-6 sm:p-10">
                  <h3 className="t-h3 text-foreground">Chcete výsledky e-mailem?</h3>
                  <p className="mt-3 text-muted-foreground">Pošleme vám přehled, ať ho máte po ruce, třeba pro svého webaře.</p>
                  {mail === "sent" ? (
                    <p className="mt-6 flex items-center gap-2 text-foreground" role="status">
                      <Check size={18} {...iconProps} className="text-positive" aria-hidden="true" />
                      Odesláno na {email}.
                    </p>
                  ) : (
                    <form onSubmit={sendMail} className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <div className="absolute left-[-9999px]" aria-hidden="true">
                        <label htmlFor="audit-website">Nevyplňujte toto pole</label>
                        <input id="audit-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                      </div>
                      <label htmlFor="audit-email" className="sr-only">E-mail</label>
                      <input id="audit-email" type="email" required autoComplete="email" placeholder="jan@firma.cz" className={inputClass}
                        value={email} onChange={(e) => setEmail(e.target.value)} />
                      <TicksButton type="submit" disabled={mail === "sending"} className="shrink-0">
                        {mail === "sending" ? "Odesíláme" : "Poslat"}
                      </TicksButton>
                    </form>
                  )}
                  {mail === "error" && <p className="mt-3 text-destructive" role="alert">{mailError}</p>}
                  <p className="label mt-4 normal-case">E-mail použijeme jen k odeslání výsledků a případné odpovědi. Žádný newsletter.</p>
                </div>
                <div className="border-t border-line p-6 sm:p-10 lg:border-l lg:border-t-0">
                  <h3 className="t-h3 text-foreground">Opravit, nebo postavit znovu?</h3>
                  <p className="mt-3 text-muted-foreground">
                    Projdeme výsledky s vámi a řekneme, co se vyplatí opravit a kdy je levnější nový web. Cenu znáte předem.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-4">
                    <SplitButton to="/poptavka?typ=web">Poslat poptávku</SplitButton>
                    <TicksButton to="/kalkulacka">Kolik vás web stojí</TicksButton>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
