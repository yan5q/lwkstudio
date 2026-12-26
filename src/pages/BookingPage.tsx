import { trackLead } from "@/lib/analytics";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Phone, Video } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { BookingData } from "@/components/three/scenes";
import { IndexLink, SplitButton, container, iconProps } from "@/components/brand";
import type { BookingRequest } from "@/lib/contract";
import { personById } from "@/data/site";
import { AreaField, Field, FormStyles, Honeypot, Notice, RadioCell, rules, useForm } from "@/components/contact/form";
import { PersonPicker, type PersonChoice } from "@/components/contact/people";
import { DirectContacts, SlotPicker, fmt, slotLabel, useSlots } from "@/components/contact/slots";

const f = fmt("cs");

export function BookingPage() {
  const { days, failed, reload } = useSlots();
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [channel, setChannel] = useState<BookingRequest["channel"]>("phone");
  const [person, setPerson] = useState<PersonChoice>("any");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [booked, setBooked] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const form = useForm(
    { name: "", email: "", phone: "", topic: "" },
    { name: rules.name("cs"), email: rules.email("cs"), phone: rules.phone("cs", true) },
    "bk",
  );

  const sceneData = useMemo<BookingData>(
    () => ({ date: slot ?? (date ? `${date}T11:00:00Z` : null), hasTime: !!slot, confirmed: status === "success" }),
    [slot, date, status],
  );

  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  const pickSlot = (s: string) => {
    setSlot(s);
    // on phones, bring the contact step into view
    requestAnimationFrame(() => {
      const el = formRef.current;
      if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!slot || status === "sending") return;
    if (!form.check()) return;
    const v = form.values;
    if (honeypot) {
      setBooked(slotLabel(slot, "cs"));
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const body: BookingRequest & { start: string } = {
      startAt: slot,
      start: slot, // the current API still reads `start`
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      channel,
      topic: v.topic.trim() || undefined,
      person,
      website: honeypot,
    };
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const r = await res.json().catch(() => ({}));
      if (r?.success) {
        trackLead("rezervace");
        setBooked(r.data?.when || slotLabel(slot, "cs"));
        setStatus("success");
        return;
      }
      setStatus("error");
      if (res.status === 409) {
        // someone was faster: refresh the times and let them pick again
        setError("Tenhle čas si mezitím někdo vzal. Vyberte prosím jiný.");
        setSlot(null);
        void reload();
      } else {
        setError(r?.error || "Rezervace se nepodařila. Zkuste to prosím znovu, nebo se ozvěte napřímo:");
      }
    } catch {
      setStatus("error");
      setError("Rezervace se nepodařila. Zkuste to prosím znovu, nebo se ozvěte napřímo:");
    }
  };

  const v = form.values;
  const who = person === "any" ? null : personById(person);

  return (
    <>
      <Navbar />
      <SEO
        title="Rezervace 15minutového hovoru"
        description="Vyberte si termín a probereme váš web, e-shop nebo aplikaci po telefonu nebo přes video. 15 minut, zdarma a nezávazně. Lowkey Studio, Praha."
        keywords="konzultace webu zdarma, rezervace hovoru, web na míru konzultace, Lowkey Studio"
      />
      <FormStyles />
      <main className="min-h-screen">
        <div className={`${container} pt-36 pb-16 lg:pt-44 lg:pb-[104px]`}>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
            {/* Intro */}
            <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start lg:pr-10">
              <h1 className="t-h1">Zavolejme si na 15&nbsp;minut.</h1>
              <p className="t-body mt-6 max-w-[44ch]">
                Řeknete nám, co potřebujete. My vám řekneme, jak bychom to postavili, za kolik a za jak dlouho.
                Zdarma a bez závazků.
              </p>
              <Scene3D variant="booking" progress={1} data={sceneData} className="mt-8 h-56 sm:h-72 lg:h-80" />
              <ul className="mt-8 border-t border-line">
                {[
                  "Po telefonu nebo přes video, jak se vám to hodí",
                  "Pozvánka do kalendáře vám přijde e-mailem",
                  "Časy jsou v pražském čase",
                ].map((x) => (
                  <li key={x} className="flex items-center gap-3 border-b border-line py-3 text-[17px]">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-lead" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>

            {/* Picker + form */}
            <div className="min-w-0 lg:col-span-7">
              {status === "success" ? (
                <div className="enter border border-line bg-card p-6 sm:p-10" role="status">
                  <h2 ref={doneRef} tabIndex={-1} className="t-h2 no-ring">Díky, hovor máme zapsaný.</h2>
                  <p className="mt-4 font-mono text-[15px] uppercase tabular">{booked}</p>
                  <p className="mt-4 max-w-[52ch] text-[17px]">
                    {channel === "meet"
                      ? "Odkaz na videohovor vám pošleme e-mailem před hovorem."
                      : `Zavoláme vám na ${v.phone}.`}{" "}
                    {who ? `Volat bude ${who.name.split(" ")[0]}.` : ""} Potvrzení přijde na {v.email || "váš e-mail"}.
                  </p>
                  <div className="mt-8">
                    <IndexLink n={1} to="/poptavka">Mezitím si spočítejte orientační cenu</IndexLink>
                  </div>
                </div>
              ) : (
                <div className="border border-line bg-card p-6 sm:p-10">
                  <h2 className="sr-only">Vyberte den a čas</h2>
                  <div className="mt-6">
                    <SlotPicker
                      lang="cs"
                      idPrefix="bk-sp"
                      compact
                      days={days}
                      failed={failed}
                      reload={() => void reload()}
                      date={date}
                      slot={slot}
                      onDate={(d) => {
                        setDate(d);
                        setSlot(null);
                      }}
                      onSlot={pickSlot}
                    />
                  </div>

                  {status === "error" && !slot && (
                    <div className="mt-6">
                      <Notice>{error}</Notice>
                    </div>
                  )}

                  <div ref={formRef} className="scroll-mt-28">
                    {slot ? (
                      <form onSubmit={submit} noValidate className="enter mt-10 border-t border-line pt-8">
                        <h2 className="t-h3">
                          <span className="first-letter:uppercase inline-block">{slotLabel(slot, "cs")}</span>
                        </h2>
                        <Honeypot id="bk-website" value={honeypot} onChange={setHoneypot} label="Nevyplňujte toto pole" />

                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                          <fieldset className="sm:col-span-2">
                            <legend className="mb-2 text-[15px] font-medium">Jak si zavoláme?</legend>
                            <div className="grid grid-cols-2 gap-1">
                              <RadioCell name="bk-channel" checked={channel === "phone"} onChange={() => setChannel("phone")}>
                                <Phone size={16} {...iconProps} aria-hidden="true" /> Telefon
                              </RadioCell>
                              <RadioCell name="bk-channel" checked={channel === "meet"} onChange={() => setChannel("meet")}>
                                <Video size={16} {...iconProps} aria-hidden="true" /> Videohovor
                              </RadioCell>
                            </div>
                          </fieldset>
                          <div className="sm:col-span-2">
                            <PersonPicker lang="cs" value={person} onChange={setPerson} name="bk-person" />
                          </div>
                          <Field lang="cs" label="Jméno" f={form.field("name")} autoComplete="name" placeholder="Jana Nováková" required />
                          <Field lang="cs" label="E-mail" f={form.field("email")} type="email" inputMode="email" autoComplete="email" placeholder="jana@firma.cz" required />
                          <Field lang="cs" label="Telefon" f={form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+420 777 123 456" required
                            hint={channel === "meet" ? "Kdyby se video nepovedlo spojit." : undefined} />
                          <div className="sm:col-span-2">
                            <AreaField lang="cs" label="O čem si promluvíme?" optional f={form.field("topic")} rows={3}
                              placeholder="Nový web pro autoservis, rezervace online" />
                          </div>
                        </div>

                        {status === "error" && (
                          <div className="mt-6">
                            <Notice>
                              <p>{error}</p>
                              <DirectContacts />
                            </Notice>
                          </div>
                        )}

                        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm">15 minut, zdarma a nezávazně.</p>
                          <SplitButton type="submit" disabled={status === "sending"}>
                            {status === "sending"
                              ? "Rezervujeme"
                              : `Rezervovat ${f.long.format(new Date(slot)).split(" ").slice(1).join(" ")} v ${f.time.format(new Date(slot))}`}
                          </SplitButton>
                        </div>
                      </form>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
