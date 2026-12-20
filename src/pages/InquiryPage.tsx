import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { EstimateData } from "@/components/three/scenes";
import { IndexLink, SplitButton, Tile, container, iconProps } from "@/components/brand";
import { AreaField, Field, FormStyles, Honeypot, Notice, rules, useForm } from "@/components/contact/form";
import { DirectContacts } from "@/components/contact/slots";
import type { ContactRequest } from "@/lib/contract";
import {
  CONTENT, DESIGN, KINDS, KIND_ACCENT, TIMELINE, describe, emptyAnswers, estimate, formatKc, formatRange,
  type Answers, type Kind, type Option,
} from "@/lib/estimate";

const STEPS = ["Typ projektu", "Rozsah", "Funkce", "Design a termín", "Kontakt"] as const;

/** A single-choice row with a square marker, for the scope / design / timeline questions. */
function Choice({ option, selected, onSelect, name, extra }: {
  option: Option; selected: boolean; onSelect: () => void; name: string; extra?: string;
}) {
  return (
    <label
      className={`press flex min-h-14 cursor-pointer items-start gap-3 border px-4 py-3 duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground ${
        selected ? "border-foreground bg-background" : "border-input-border bg-card hover-line"
      }`}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className={`mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center border ${selected ? "border-foreground" : "border-input-border"}`}
      >
        {selected && <span className="h-2.5 w-2.5 bg-lead" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-medium text-foreground">{option.label}</span>
        {option.hint && <span className="mt-0.5 block text-[15px] text-muted-foreground">{option.hint}</span>}
      </span>
      {extra && <span className="shrink-0 pt-1 font-mono text-xs tabular text-muted-foreground">{extra}</span>}
    </label>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-medium text-foreground">{legend}</legend>
      <div className="grid gap-1">{children}</div>
    </fieldset>
  );
}

const plus = (n: number) => `+${n.toLocaleString("cs-CZ")} Kč`;

export function InquiryPage() {
  const [params] = useSearchParams();
  const initialKind = KINDS.some((k) => k.id === params.get("typ")) ? (params.get("typ") as Kind) : null;
  const obor = params.get("obor")?.slice(0, 80) ?? "";

  const [answers, setAnswers] = useState<Answers>({ ...emptyAnswers, kind: initialKind });
  const [step, setStep] = useState(initialKind ? 1 : 0);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const form = useForm(
    { name: "", company: "", email: "", phone: "", message: "" },
    { name: rules.name("cs"), email: rules.email("cs"), phone: rules.phone("cs", true, "Telefon prosím doplňte, nabídku rádi probereme i po telefonu.") },
    "wiz",
  );

  const kind = KINDS.find((k) => k.id === answers.kind) ?? null;
  const range = estimate(answers);

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeading.current?.focus({ preventScroll: true });
    const top = stepHeading.current?.getBoundingClientRect().top ?? 0;
    if (top < 120 || top > window.innerHeight * 0.6) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - 160, behavior: reduce ? "auto" : "smooth" });
    }
  }, [step, status]);

  const sceneData = useMemo<EstimateData>(
    () => ({
      kind: answers.kind,
      blocks: answers.features.length,
      size: kind ? Math.max(0, kind.sizes.findIndex((s) => s.id === answers.size)) : 0,
      step: step / (STEPS.length - 1),
    }),
    [answers.kind, answers.features.length, answers.size, kind, step],
  );

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value }));
  const pickKind = (id: Kind) => {
    // switching type clears the answers that belong to the old type
    setAnswers((a) => (a.kind === id ? a : { ...a, kind: id, size: null, features: [] }));
    setStep(1);
  };
  const toggleFeature = (id: string) =>
    setAnswers((a) => ({ ...a, features: a.features.includes(id) ? a.features.filter((f) => f !== id) : [...a.features, id] }));

  const canNext = [!!answers.kind, !!answers.size, true, !!answers.design && !!answers.content && !!answers.timeline, true][step];
  const missing = ["Vyberte typ projektu.", "Vyberte rozsah.", "", "Vyberte grafiku, obsah i termín.", ""][step];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      if (canNext) setStep(step + 1);
      return;
    }
    if (status === "sending" || !form.check()) return;
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const v = form.values;
    const details = describe(answers);
    if (obor) details.unshift({ label: "Obor", value: obor });
    const body: ContactRequest & { company?: string; subject: string; details: typeof details; estimate?: string; lang: "cs" } = {
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      company: v.company.trim() || undefined,
      message: v.message.trim() || "(bez zprávy, vše je v odpovědích výše)",
      service: kind?.label,
      budget: range ? formatRange(range) : undefined,
      website: honeypot,
      subject: `Poptávka: ${kind?.label ?? "projekt"}${range ? `, ${formatRange(range)}` : ""}`,
      details,
      estimate: range ? formatRange(range) : undefined,
      lang: "cs",
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json().catch(() => ({}));
      if (result?.success) setStatus("success");
      else {
        setStatus("error");
        setError("Poptávku se nepodařilo odeslat. Zkuste to prosím znovu, nebo se ozvěte napřímo:");
      }
    } catch {
      setStatus("error");
      setError("Poptávku se nepodařilo odeslat. Zkuste to prosím znovu, nebo se ozvěte napřímo:");
    }
  };

  const summary = describe(answers);
  const headingClass = "t-h3 mt-3 no-ring";

  return (
    <>
      <Navbar />
      <SEO
        title="Poptávka a orientační cena"
        description="Odpovězte na pár otázek o svém webu, e-shopu nebo aplikaci a hned uvidíte orientační cenu. Nezávazně, do 24 hodin se ozveme s přesnou nabídkou. Lowkey Studio, Praha."
        keywords="poptávka webu, cena webu, kolik stojí web, cena e-shopu, cena mobilní aplikace, kalkulačka ceny webu"
      />
      <FormStyles />
      <main className="min-h-screen">
        <div className={`${container} pt-36 pb-16 lg:pt-44 lg:pb-[104px]`}>
          <div className="max-w-3xl">
            <h1 className="t-h1">Spočítejte si orientační cenu.</h1>
            <p className="t-body mt-6 max-w-[52ch] text-muted-foreground">
              Pět krátkých otázek. Cenu vidíte hned, přesnou nabídku vám pošleme do 24 hodin.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-6">
            {/* Wizard */}
            <div className="min-w-0 lg:col-span-7">
              {status !== "success" && (
                <ol className="mb-6 grid grid-cols-5 gap-1" aria-label="Postup">
                  {STEPS.map((label, i) => (
                    <li key={label} className="min-w-0">
                      <button
                        type="button"
                        disabled={i > step || (i > 0 && !answers.kind)}
                        onClick={() => setStep(i)}
                        aria-current={i === step ? "step" : undefined}
                        aria-label={`Krok ${i + 1}: ${label}`}
                        className="group block min-h-11 w-full text-left disabled:cursor-default"
                      >
                        <span className={`block h-1 transition-colors duration-200 ${i < step ? "bg-foreground" : i === step ? "bg-lead" : "bg-line"}`} />
                        <span className={`label mt-2 hidden truncate sm:block ${i === step ? "!text-foreground" : ""}`}>
                          <span className="tabular">{String(i + 1).padStart(2, "0")}</span> {label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}

              <div className="border border-line bg-card p-6 sm:p-10">
                {status === "success" ? (
                  <div className="enter" role="status">
                    <h2 ref={stepHeading} tabIndex={-1} className="t-h2 no-ring">
                      Díky, ozveme se do 24&nbsp;hodin.
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[17px] text-muted-foreground">
                      Shrnutí vám přijde e-mailem. Chcete to probrat rovnou? Zarezervujte si krátký hovor.
                    </p>
                    <div className="mt-8">
                      <SplitButton to="/rezervace">Rezervovat 15 minut</SplitButton>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate>
                    <p className="label">
                      Krok <span className="tabular">{step + 1}</span> z <span className="tabular">{STEPS.length}</span>
                    </p>

                    {step === 0 && (
                      <div key="s0" className="enter">
                        <h2 ref={stepHeading} tabIndex={-1} className={headingClass}>Co potřebujete?</h2>
                        <div className="mt-6 grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {KINDS.map((k) => (
                            <button
                              key={k.id}
                              type="button"
                              onClick={() => pickKind(k.id)}
                              aria-pressed={answers.kind === k.id}
                              className={`press flex min-h-28 flex-col items-start border p-5 sm:min-h-36 text-left duration-150 ${
                                answers.kind === k.id ? "border-foreground bg-background" : "border-input-border bg-card hover-line"
                              }`}
                            >
                              <Tile accent={KIND_ACCENT[k.id]} size={28} />
                              <span className="mt-4 text-[19px] font-medium leading-tight text-foreground">{k.label}</span>
                              <span className="mt-1 text-[15px] text-muted-foreground">{k.description}</span>
                              <span className="mt-auto pt-4 font-mono text-[13px] uppercase tabular text-accent-text">od {formatKc(k.base)}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 1 && kind && (
                      <div key="s1" className="enter">
                        <h2 ref={stepHeading} tabIndex={-1} className={headingClass}>{kind.sizeQuestion}</h2>
                        <div className="mt-6 grid gap-1" role="radiogroup" aria-label={kind.sizeQuestion}>
                          {kind.sizes.map((s) => (
                            <Choice key={s.id} name="size" option={s} selected={answers.size === s.id} onSelect={() => set("size", s.id)} />
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 2 && kind && (
                      <div key="s2" className="enter">
                        <h2 ref={stepHeading} tabIndex={-1} className={headingClass}>
                          Co má {kind.id === "eshop" ? "e-shop" : kind.id === "app" ? "aplikace" : kind.id === "system" ? "aplikace" : "web"} umět navíc?
                        </h2>
                        <p className="mt-2 text-[15px] text-muted-foreground">
                          Vyberte, co se hodí. Responzivní zobrazení, základní SEO a kontaktní formulář jsou v ceně vždy.
                        </p>
                        <div className="mt-6 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                          {kind.features.map((f) => {
                            const on = answers.features.includes(f.id);
                            return (
                              <button
                                key={f.id}
                                type="button"
                                role="checkbox"
                                aria-checked={on}
                                onClick={() => toggleFeature(f.id)}
                                className={`press flex min-h-14 items-start gap-3 border px-4 py-3 text-left duration-150 ${
                                  on ? "border-foreground bg-background" : "border-input-border bg-card hover-line"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center border ${
                                    on ? "border-foreground bg-foreground text-background" : "border-input-border"
                                  }`}
                                >
                                  {on && <Check size={12} {...iconProps} strokeWidth={3} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[16px] font-medium text-foreground">{f.label}</span>
                                  {f.hint && <span className="mt-0.5 block text-sm text-muted-foreground">{f.hint}</span>}
                                </span>
                                <span className="shrink-0 pt-1 font-mono text-xs tabular text-muted-foreground">{plus(f.price)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div key="s3" className="enter">
                        <h2 ref={stepHeading} tabIndex={-1} className={headingClass}>Design, obsah a termín</h2>
                        <div className="mt-6 space-y-8">
                          <Group legend="Jak to bude s grafikou?">
                            {DESIGN.map((d) => (
                              <Choice key={d.id} name="design" option={d} selected={answers.design === d.id} onSelect={() => set("design", d.id)} />
                            ))}
                          </Group>
                          <Group legend="Texty a fotky">
                            {CONTENT.map((c) => (
                              <Choice
                                key={c.id}
                                name="content"
                                option={c}
                                selected={answers.content === c.id}
                                onSelect={() => set("content", c.id)}
                                extra={c.price ? plus(c.price) : undefined}
                              />
                            ))}
                          </Group>
                          <Group legend="Kdy to potřebujete?">
                            {TIMELINE.map((t) => (
                              <Choice key={t.id} name="timeline" option={t} selected={answers.timeline === t.id} onSelect={() => set("timeline", t.id)} />
                            ))}
                          </Group>
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <div key="s4" className="enter">
                        <h2 ref={stepHeading} tabIndex={-1} className={headingClass}>Kam vám máme poslat nabídku?</h2>
                        <Honeypot id="wiz-website" value={honeypot} onChange={setHoneypot} label="Nevyplňujte toto pole" />
                        <div className="mt-6 grid gap-6 sm:grid-cols-2">
                          <Field lang="cs" label="Jméno" f={form.field("name")} autoComplete="name" placeholder="Jana Nováková" required />
                          <Field lang="cs" label="Firma" optional f={form.field("company")} autoComplete="organization" placeholder="Truhlářství Novák" />
                          <Field lang="cs" label="E-mail" f={form.field("email")} type="email" inputMode="email" autoComplete="email" placeholder="jana@firma.cz" required />
                          <Field lang="cs" label="Telefon" f={form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+420 777 123 456" required />
                          <div className="sm:col-span-2">
                            <AreaField lang="cs" label="Něco dalšího?" optional f={form.field("message")} rows={4}
                              placeholder="Odkaz na současný web, weby, které se vám líbí, rozpočet" />
                          </div>
                        </div>
                      </div>
                    )}

                    {status === "error" && (
                      <div className="mt-6">
                        <Notice>
                          <p>{error}</p>
                          <DirectContacts />
                        </Notice>
                      </div>
                    )}

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-8">
                      {step > 0 ? (
                        <button
                          type="button"
                          onClick={() => setStep(step - 1)}
                          className="press inline-flex min-h-12 items-center gap-2 px-2 text-[15px] font-medium text-muted-foreground duration-150 hover:text-foreground"
                        >
                          <ArrowLeft size={16} {...iconProps} aria-hidden="true" />
                          Zpět
                        </button>
                      ) : <span />}
                      {step === 0 ? null : (
                        <div className="flex flex-wrap items-center justify-end gap-4">
                          {!canNext && missing && <p className="text-sm text-muted-foreground" aria-live="polite">{missing}</p>}
                          <SplitButton type="submit" disabled={!canNext || status === "sending"}>
                            {step < 4
                              ? step === 2 && !answers.features.length ? "Stačí základ" : "Pokračovat"
                              : status === "sending" ? "Odesíláme" : "Odeslat poptávku"}
                          </SplitButton>
                        </div>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* On phones the estimate card sits below the form, so the price rides along at the bottom. */}
              {range && status !== "success" && (
                <div className="sticky bottom-[5.5rem] z-10 -mx-6 mt-4 border-y border-line bg-background/95 px-6 py-3 backdrop-blur sm:-mx-10 sm:px-10 lg:hidden">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="label">Orientačně</span>
                    <span className="font-mono text-[15px] tabular text-foreground">{formatRange(range)}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Live estimate */}
            <aside className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start" aria-label="Orientační cena">
              <div className="border border-line bg-card p-6 sm:p-8">
                <Scene3D variant="estimate" progress={sceneData.step} data={sceneData} className="-mx-2 -mt-2 h-44 sm:h-56" />
                <p className="label mt-4">Orientační cena</p>
                <p className="mt-2 font-mono text-2xl tabular text-foreground sm:text-[1.75rem]" aria-live="polite">
                  {range ? formatRange(range) : <span className="text-muted-foreground">Vyberte typ projektu</span>}
                </p>
                {summary.length > 0 && (
                  <dl className="mt-6 border-t border-line text-[15px]">
                    {summary.map((d) => (
                      <div key={d.label} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-2.5">
                        <dt className="label pt-0.5">{d.label}</dt>
                        <dd className="text-foreground">{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="mt-6 text-sm leading-[1.5] text-muted-foreground">
                  Cena slouží pro představu a není závazná. Přesnou nabídku připravíme po krátkém hovoru,
                  až budeme vědět, co přesně potřebujete.
                </p>
              </div>
              <div className="mt-4">
                <IndexLink n={1} to="/rezervace">Raději si zavoláme? Rezervujte si 15 minut</IndexLink>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Nebo napište přes <Link to="/contact#brief" className="underline underline-offset-4 hover:text-foreground">kontaktní formulář</Link>.
              </p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
