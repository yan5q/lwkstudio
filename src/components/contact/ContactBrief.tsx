/**
 * The contact brief (brand manual 04.3): the enquiry form as one sentence whose chips are
 * the fields, then name / email / phone / message, who you want to talk to, and an optional
 * 15-minute call slot. POST /api/contact with a ContactRequest (+ `slot`, `person`).
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarClock, X } from "lucide-react";
import { SplitButton, TicksButton, iconProps } from "@/components/brand";
import type { ContactRequest, Lang } from "@/lib/contract";
import { ChipSelect, ChipStyles, type ChipOption } from "./ChipSelect";
import { AreaField, Field, FormStyles, Honeypot, Notice, rules, useForm } from "./form";
import { PersonPicker, type PersonChoice } from "./people";
import { DirectContacts, SlotPicker, slotLabel, useSlots } from "./slots";

type Opts = Record<Lang, ChipOption[]>;

const SERVICES: Opts = {
  cs: [
    { id: "web", label: "web", accent: "tomato", icon: "code" },
    { id: "eshop", label: "e-shop", accent: "tomato", icon: "code" },
    { id: "webapp", label: "webovou aplikaci", accent: "cobalt", icon: "globe" },
    { id: "app", label: "mobilní aplikaci", accent: "cobalt", icon: "arrow" },
    { id: "automation", label: "automatizaci", accent: "pool", icon: "cursor" },
    { id: "other", label: "něco jiného", accent: "apricot", icon: "sparkle" },
  ],
  en: [
    { id: "web", label: "a website", accent: "tomato", icon: "code" },
    { id: "eshop", label: "an online shop", accent: "tomato", icon: "code" },
    { id: "webapp", label: "a web app", accent: "cobalt", icon: "globe" },
    { id: "app", label: "a mobile app", accent: "cobalt", icon: "arrow" },
    { id: "automation", label: "an automation", accent: "pool", icon: "cursor" },
    { id: "other", label: "something else", accent: "apricot", icon: "sparkle" },
  ],
};

const FIELDS: Opts = {
  cs: [
    { id: "business", label: "svou firmu" },
    { id: "food", label: "kavárnu nebo restauraci" },
    { id: "shop", label: "obchod" },
    { id: "trade", label: "řemeslnou firmu" },
    { id: "salon", label: "salon nebo studio" },
    { id: "stay", label: "ubytování" },
    { id: "office", label: "kancelář nebo služby" },
    { id: "nonprofit", label: "neziskovku" },
    { id: "other", label: "jiný obor" },
  ],
  en: [
    { id: "business", label: "my business" },
    { id: "food", label: "a café or restaurant" },
    { id: "shop", label: "a shop" },
    { id: "trade", label: "a trade business" },
    { id: "salon", label: "a salon or studio" },
    { id: "stay", label: "a guesthouse or hotel" },
    { id: "office", label: "an office or services" },
    { id: "nonprofit", label: "a non-profit" },
    { id: "other", label: "something else" },
  ],
};

const BUDGETS: Opts = {
  cs: [
    { id: "open", label: "zatím otevřeným" },
    { id: "20", label: "do 20 tisíc" },
    { id: "40", label: "do 40 tisíc" },
    { id: "80", label: "do 80 tisíc" },
    { id: "150", label: "do 150 tisíc" },
    { id: "150+", label: "nad 150 tisíc" },
  ],
  en: [
    { id: "open", label: "not sure yet" },
    { id: "20", label: "up to CZK 20k" },
    { id: "40", label: "up to CZK 40k" },
    { id: "80", label: "up to CZK 80k" },
    { id: "150", label: "up to CZK 150k" },
    { id: "150+", label: "over CZK 150k" },
  ],
};

/** ?topic= (old links) and ?typ= (calculator kinds) preselect the service chip. */
const TOPIC_TO_SERVICE: Record<string, string> = {
  website: "web", web: "web", eshop: "eshop", app: "app", custom: "automation", system: "webapp", automation: "automation",
};

const copy = {
  cs: {
    eyebrow: "Brief",
    sentence: ["Potřebuji", "pro", "s\u00a0rozpočtem", "."],
    chipService: "Co potřebujete",
    chipField: "Pro jaký obor",
    chipBudget: "Rozpočet",
    legend: "Krátké zadání",
    name: "Jméno",
    namePh: "Jana Nováková",
    email: "E-mail",
    emailPh: "jana@firma.cz",
    phone: "Telefon",
    phonePh: "+420 777 123 456",
    phoneHint: "Zavoláme jen, když si o to řeknete.",
    message: "Pár vět k tomu",
    messagePh: "Co to má umět, do kdy to potřebujete, odkaz na současný web.",
    callTitle: "Chcete si rovnou zavolat?",
    callText: "Vyberte si 15 minut. Hovor zapíšeme spolu se zprávou.",
    callOpen: "Vybrat čas hovoru",
    callClose: "Bez hovoru",
    picked: "Hovor",
    unpick: "Zrušit čas",
    send: "Odeslat",
    sendCall: "Odeslat a zarezervovat",
    sending: "Odesíláme",
    note: "Odpovíme do 24 hodin.",
    honeypot: "Nevyplňujte toto pole",
    doneTitle: "Díky, ozveme se do 24 hodin.",
    doneCall: (when: string, phone: string) => `Hovor máme zapsaný na ${when}. Zavoláme vám na ${phone}.`,
    doneMail: (email: string) => `Odpověď pošleme na ${email}.`,
    another: "Napsat další zprávu",
    failed: "Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, nebo se ozvěte napřímo:",
    taken: "Tenhle čas si mezitím někdo vzal. Vyberte prosím jiný.",
    fieldLabel: "Obor",
    noMessage: "(bez zprávy, zadání je ve větě výše)",
  },
  en: {
    eyebrow: "Brief",
    sentence: ["I need", "for", ", budget", "."],
    chipService: "What you need",
    chipField: "What kind of business",
    chipBudget: "Budget",
    legend: "Short brief",
    name: "Name",
    namePh: "Jane Smith",
    email: "Email",
    emailPh: "jane@company.com",
    phone: "Phone",
    phonePh: "+1 555 123 4567",
    phoneHint: "We only call if you ask us to.",
    message: "A few words about it",
    messagePh: "What it should do, when you need it, a link to your current site.",
    callTitle: "Want to talk it through?",
    callText: "Pick 15 minutes. We'll book the call together with your message.",
    callOpen: "Pick a time for a call",
    callClose: "No call",
    picked: "Call",
    unpick: "Remove time",
    send: "Send",
    sendCall: "Send and book",
    sending: "Sending",
    note: "We reply within 24 hours.",
    honeypot: "Leave this field empty",
    doneTitle: "Thanks, we'll be in touch within 24 hours.",
    doneCall: (when: string, phone: string) => `Your call is booked for ${when} (Prague time). We'll call you on ${phone}.`,
    doneMail: (email: string) => `We'll reply to ${email}.`,
    another: "Send another message",
    failed: "The message didn't go through. Please try again, or reach us directly:",
    taken: "Someone took that time a moment ago. Please pick another one.",
    fieldLabel: "Field",
    noMessage: "(no message, the brief is in the sentence above)",
  },
};

export function ContactBrief({ lang, idPrefix = "brief", headingLevel = 2 }: { lang: Lang; idPrefix?: string; headingLevel?: 2 | 3; n?: string }) {
  const t = copy[lang];
  const [params] = useSearchParams();
  const preset = TOPIC_TO_SERVICE[params.get("topic") ?? params.get("typ") ?? ""] ?? "web";

  const [service, setService] = useState(preset);
  const [field, setField] = useState("business");
  const [budget, setBudget] = useState("open");
  const [person, setPerson] = useState<PersonChoice>("any");
  const [callOpen, setCallOpen] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ email: string; phone: string; slot: string | null }>({ email: "", phone: "", slot: null });
  const doneRef = useRef<HTMLHeadingElement>(null);
  const slots = useSlots(callOpen);

  const form = useForm(
    { name: "", email: "", phone: "", message: "" },
    { name: rules.name(lang), email: rules.email(lang), phone: rules.phone(lang, !!slot) },
    idPrefix,
  );

  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  const pick = (list: Opts, id: string) => list[lang].find((o) => o.id === id)?.label ?? "";
  const sentence = `${t.sentence[0]} ${pick(SERVICES, service)} ${t.sentence[1]} ${pick(FIELDS, field)}${lang === "en" ? "" : " "}${t.sentence[2]} ${pick(BUDGETS, budget)}${t.sentence[3]}`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!form.check()) return;
    const v = form.values;
    if (honeypot) {
      setSent({ email: v.email, phone: v.phone, slot: null });
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const body: ContactRequest & { subject: string; lang: Lang; details: { label: string; value: string }[] } = {
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || undefined,
      message: v.message.trim() || t.noMessage,
      service: pick(SERVICES, service),
      budget: pick(BUDGETS, budget),
      person,
      ...(slot ? { slot } : {}),
      website: honeypot,
      // extras the current mailer reads; harmless for the contract
      subject: sentence,
      lang,
      details: [{ label: t.fieldLabel, value: pick(FIELDS, field) }],
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const r = await res.json().catch(() => ({}));
      if (r?.success) {
        setSent({ email: body.email, phone: body.phone ?? "", slot });
        setStatus("success");
        form.reset();
        setSlot(null);
        setDate(null);
        setCallOpen(false);
        return;
      }
      if (res.status === 409 && slot) {
        setSlot(null);
        void slots.reload();
        setError(t.taken);
      } else {
        setError(t.failed);
      }
      setStatus("error");
    } catch {
      setError(t.failed);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="enter border border-line bg-card p-6 sm:p-10" role="status">
        <FormStyles />
        <h2 ref={doneRef} tabIndex={-1} className="t-h2 max-w-[22ch] no-ring">{t.doneTitle}</h2>
        {sent.slot && <p className="mt-4 max-w-[52ch] text-[17px] first-letter:uppercase">{t.doneCall(slotLabel(sent.slot, lang), sent.phone)}</p>}
        {sent.email && <p className="mt-2 text-[17px] text-muted-foreground">{t.doneMail(sent.email)}</p>}
        <div className="mt-8">
          <TicksButton onClick={() => setStatus("idle")}>{t.another}</TicksButton>
        </div>
      </div>
    );
  }

  const H = `h${headingLevel}` as "h2" | "h3";

  return (
    <form onSubmit={submit} noValidate className="relative border border-line bg-card p-6 sm:p-10" aria-labelledby={`${idPrefix}-legend`}>
      <FormStyles />
      <ChipStyles />
      <Honeypot id={`${idPrefix}-website`} value={honeypot} onChange={setHoneypot} label={t.honeypot} />

      <fieldset className="mt-4">
        <legend id={`${idPrefix}-legend`} className="sr-only">{t.legend}</legend>
        <p className="brief-sentence">
          {t.sentence[0]}{" "}
          <ChipSelect id={`${idPrefix}-service`} label={t.chipService} value={service} options={SERVICES[lang]} onChange={setService} accent="tomato" icon="code" />{" "}
          {t.sentence[1]}{" "}
          <ChipSelect id={`${idPrefix}-field`} label={t.chipField} value={field} options={FIELDS[lang]} onChange={setField} accent="butter" icon="sparkle" />
          {lang === "en" ? "" : " "}
          {t.sentence[2]}{" "}
          <ChipSelect id={`${idPrefix}-budget`} label={t.chipBudget} value={budget} options={BUDGETS[lang]} onChange={setBudget} accent="bubblegum" icon="arrow" />
          {t.sentence[3]}
        </p>
      </fieldset>

      <div className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
        <Field lang={lang} label={t.name} f={form.field("name")} autoComplete="name" placeholder={t.namePh} required />
        <Field lang={lang} label={t.email} f={form.field("email")} type="email" inputMode="email" autoComplete="email" placeholder={t.emailPh} required />
        <Field
          lang={lang}
          label={t.phone}
          optional={!slot}
          f={form.field("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={t.phonePh}
          hint={slot ? undefined : t.phoneHint}
          required={!!slot}
        />
        <div className="sm:col-span-2">
          <AreaField lang={lang} label={t.message} optional f={form.field("message")} rows={4} placeholder={t.messagePh} />
        </div>
        <div className="sm:col-span-2">
          <PersonPicker lang={lang} value={person} onChange={setPerson} name={`${idPrefix}-person`} />
        </div>
      </div>

      {/* Optional: book a 15-minute call with the same message */}
      <section className="mt-10 border-t border-line pt-8" aria-labelledby={`${idPrefix}-call`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <H id={`${idPrefix}-call`} className="t-h3">{t.callTitle}</H>
            <p className="mt-2 max-w-[48ch] text-[17px] text-muted-foreground">{t.callText}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCallOpen((o) => !o);
              if (callOpen) {
                setSlot(null);
                setDate(null);
              }
            }}
            aria-expanded={callOpen}
            aria-controls={`${idPrefix}-slots`}
            className="press inline-flex min-h-12 items-center gap-2 border border-input-border bg-background px-5 text-[15px] font-medium duration-150 hover-line"
          >
            {callOpen ? <X size={16} {...iconProps} aria-hidden="true" /> : <CalendarClock size={16} {...iconProps} aria-hidden="true" />}
            {callOpen ? t.callClose : t.callOpen}
          </button>
        </div>

        {callOpen && (
          <div id={`${idPrefix}-slots`} className="enter mt-8">
            <SlotPicker
              lang={lang}
              idPrefix={`${idPrefix}-sp`}
              compact
              days={slots.days}
              failed={slots.failed}
              reload={() => void slots.reload()}
              date={date}
              slot={slot}
              onDate={(d) => {
                setDate(d);
                setSlot(null);
              }}
              onSlot={setSlot}
              headingLevel={3}
            />
            {slot && (
              <p className="enter mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-l-2 border-lead bg-background px-4 py-3 text-[17px]" aria-live="polite">
                <span className="label">{t.picked}</span>
                <span className="font-medium first-letter:uppercase">{slotLabel(slot, lang)}</span>
                <button type="button" onClick={() => setSlot(null)} className="ml-auto inline-flex min-h-11 items-center text-[15px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
                  {t.unpick}
                </button>
              </p>
            )}
          </div>
        )}
      </section>

      {status === "error" && (
        <div className="mt-8">
          <Notice>
            <p>{error}</p>
            {error === t.failed && <DirectContacts />}
          </Notice>
        </div>
      )}

      <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{t.note}</p>
        <SplitButton type="submit" disabled={status === "sending"}>
          {status === "sending" ? t.sending : slot ? t.sendCall : t.send}
        </SplitButton>
      </div>
    </form>
  );
}
