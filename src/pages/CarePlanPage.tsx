import { trackLead } from "@/lib/analytics";
import { useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SplitButton, Tag, TicksButton, container } from "@/components/brand";
import { ClosingCta, FaqList, LeadSquare, PageHero, SectionHead, Steps, fieldLabel, inputClass, sectionY } from "@/components/landing";
import { leadStyle } from "@/components/services/accents";
import { metaForPath } from "@/data/pages";
import { CARE_PATH, careFaq, careMeta, careProcess, carePlans, CARE_DISCOUNT, formatMonthly, priceOf, type CarePlan } from "@/data/carePlan";

const labelClass = fieldLabel;

export function CarePlanPage() {
  const meta = metaForPath(CARE_PATH)!;
  const [plan, setPlan] = useState<CarePlan["id"]>("firma");
  const [form, setForm] = useState({ url: "", name: "", email: "", phone: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const orderRef = useRef<HTMLElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const chosen = carePlans.find((p) => p.id === plan)!;
  const discountPct = Math.round(CARE_DISCOUNT * 100);

  const pick = (id: CarePlan["id"]) => {
    setPlan(id);
    orderRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    window.setTimeout(() => urlRef.current?.focus({ preventScroll: true }), 400);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const price = `${formatMonthly(priceOf(chosen))} měsíčně${CARE_DISCOUNT ? ` (po slevě ${discountPct} %, běžně ${formatMonthly(chosen.price)})` : ""}`;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: `Péče o web: ${chosen.name}, ${price}`,
          message: form.message.trim() || "(bez zprávy, vše je v odpovědích výše)",
          details: [
            { label: "Služba", value: "Péče o web" },
            { label: "Balíček", value: `${chosen.name}, ${price}` },
            { label: "Web", value: form.url.trim() || "Zatím nemám" },
          ],
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (result.success) {
        trackLead("pece-o-web");
        setStatus("success");
      } else {
        setStatus("error");
        setError(result.error || "Objednávku se nepodařilo odeslat.");
      }
    } catch {
      setStatus("error");
      setError("Objednávku se nepodařilo odeslat. Zkuste to prosím znovu.");
    }
  };

  return (
    <div style={leadStyle("butter")}>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen">
        <PageHero
          crumbs={[{ name: "Služby", to: "/services" }, { name: "Péče o web" }]}
          title={careMeta.h1}
          intro={careMeta.intro}
        >
          <p data-reveal className="mt-8 flex flex-wrap items-center gap-3">
            {CARE_DISCOUNT > 0 && <Tag accent="butter">Teď sleva {discountPct} % na všechny balíčky</Tag>}
            <span className="label">Měsíční platba · bez závazku · zrušit jde kdykoli</span>
          </p>
        </PageHero>

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="plans">
          <div className={container}>
            <h2 id="plans" className="sr-only">Balíčky péče o web</h2>
            <ul className="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-label="Balíčky péče o web">
              {carePlans.map((p, i) => (
                <li
                  key={p.id}
                  className={`relative flex flex-col border bg-card p-6 sm:p-8 ${p.popular ? "border-foreground" : "border-line"}`}
                >
                  {p.popular && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-butter" />}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-[13px] tabular-nums text-accent-text">[{String(i + 1).padStart(2, "0")}]</p>
                    {p.popular && <Tag accent="butter">Nejčastější volba</Tag>}
                  </div>
                  <h3 className="t-h3 mt-6 text-foreground">{p.name}</h3>
                  <p className="mt-2 min-h-[3rem] leading-[1.5]">{p.forWho}</p>
                  <div className="mt-8 border-t border-line pt-5">
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-foreground sm:text-4xl">{formatMonthly(priceOf(p))}</span>
                      <span className="label">měsíčně</span>
                    </p>
                    {CARE_DISCOUNT > 0 && (
                      <p className="mt-1 font-mono text-sm tabular-nums text-muted-foreground">
                        <span className="sr-only">Běžná cena </span>
                        <s>{formatMonthly(p.price)}</s>
                      </p>
                    )}
                    <p className="label mt-3">{p.summary}</p>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3" aria-label={`Co obsahuje balíček ${p.name}`}>
                    {p.includes.map((it) => (
                      <li key={it} className="flex items-baseline gap-3 leading-[1.5] text-foreground">
                        <LeadSquare className="-translate-y-px" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    {p.popular ? (
                      <SplitButton onClick={() => pick(p.id)} className="w-full [&>.btn-split-label]:flex-1">
                        <span className="sr-only">Balíček {p.name}: </span>Objednat {p.name}
                      </SplitButton>
                    ) : (
                      <TicksButton onClick={() => pick(p.id)} className="w-full">
                        <span className="sr-only">Balíček {p.name}: </span>Objednat {p.name}
                      </TicksButton>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="process">
          <div className={container}>
            <SectionHead id="process" n="01" label="Začátek" title="Jak začneme" />
            <div className="mt-12"><Steps steps={careProcess} /></div>
          </div>
        </section>

        <section ref={orderRef} className={`${sectionY} scroll-mt-24`} aria-labelledby="order">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead
              className="lg:col-span-4"
              id="order"
              n="02"
              label="Objednávka"
              title="Objednat péči"
              text="Do 24 hodin se ozveme, web zkontrolujeme a domluvíme začátek. Platit začnete až od prvního měsíce péče."
            />

            {status === "success" ? (
              <div className="border-t border-foreground pt-6 lg:col-span-7 lg:col-start-6" role="status">
                <p className="t-h3 text-foreground">Děkujeme, objednávka je u nás.</p>
                <p className="mt-3 max-w-lg leading-[1.6]">
                  Balíček {chosen.name} za <span className="font-mono tabular-nums text-foreground">{formatMonthly(priceOf(chosen))}</span> měsíčně. Do 24 hodin se vám ozveme na {form.email || "váš e-mail"}.
                </p>
                <TicksButton to="/" className="mt-8">Zpět na úvod</TicksButton>
              </div>
            ) : (
              <form onSubmit={submit} className="border-t border-foreground pt-6 lg:col-span-7 lg:col-start-6">
                <fieldset>
                  <legend className={labelClass}>Balíček</legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {carePlans.map((p) => (
                      <label
                        key={p.id}
                        className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 border px-4 py-3 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring ${
                          plan === p.id ? "border-foreground bg-card" : "border-line hover:border-foreground/60"
                        }`}
                      >
                        <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
                        <span className="flex items-center gap-2.5 font-medium text-foreground">
                          <span aria-hidden="true" className={`h-2.5 w-2.5 border ${plan === p.id ? "border-transparent bg-butter" : "border-input-border"}`} />
                          {p.name}
                        </span>
                        <span className="font-mono text-sm tabular-nums text-muted-foreground">{formatMonthly(priceOf(p))}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="absolute left-[-9999px]" aria-hidden="true">
                  <label htmlFor="care-website">Nevyplňujte toto pole</label>
                  <input id="care-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <div className="mt-8 space-y-6">
                  <div>
                    <label htmlFor="care-url" className={labelClass}>
                      Adresa webu <span className="font-normal text-muted-foreground">(pokud už ho máte)</span>
                    </label>
                    <input id="care-url" ref={urlRef} inputMode="url" autoComplete="url" className={inputClass} placeholder="www.vasefirma.cz"
                      value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="care-name" className={labelClass}>Jméno a příjmení</label>
                      <input id="care-name" required autoComplete="name" className={inputClass} placeholder="Jan Novák"
                        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                      <label htmlFor="care-phone" className={labelClass}>Telefon</label>
                      <input id="care-phone" type="tel" required autoComplete="tel" className={inputClass} placeholder="+420 777 123 456"
                        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="care-email" className={labelClass}>E-mail</label>
                    <input id="care-email" type="email" required autoComplete="email" className={inputClass} placeholder="jan@firma.cz"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="care-message" className={labelClass}>
                      Poznámka <span className="font-normal text-muted-foreground">(nepovinné)</span>
                    </label>
                    <textarea id="care-message" rows={3} className={`${inputClass} h-auto resize-none py-3 leading-[1.6]`}
                      placeholder="Na čem web běží, co vás na něm trápí, od kdy chcete začít"
                      value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>
                </div>

                {status === "error" && (
                  <p className="mt-6 border border-destructive/40 px-4 py-3 text-destructive" role="alert">
                    {error}
                  </p>
                )}

                <div className="mt-10 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p>
                    {chosen.name}, <span className="font-mono tabular-nums text-foreground">{formatMonthly(priceOf(chosen))}</span> měsíčně{CARE_DISCOUNT > 0 && ` po slevě ${discountPct} %`}
                  </p>
                  <SplitButton type="submit" disabled={status === "sending"}>
                    {status === "sending" ? "Odesíláme" : "Odeslat objednávku"}
                  </SplitButton>
                </div>
                <p className="label mt-5 normal-case">
                  Odesláním nic neplatíte. Péči spustíme, až spolu domluvíme detaily.
                </p>
              </form>
            )}
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="faq" n="03" label="Otázky" title="Časté otázky" />
            <div className="lg:col-span-8"><FaqList faq={careFaq} /></div>
          </div>
        </section>

        <ClosingCta
          title="Web ještě nemáte, nebo potřebuje nový?"
          text="Postavíme vám nový a péči k němu můžete přidat hned od spuštění."
          to="/poptavka?typ=web"
          label="Spočítat cenu webu"
          secondary={{ to: "/sluzby/weby", label: "Tvorba webů" }}
        />
      </main>
      <Footer />
    </div>
  );
}
