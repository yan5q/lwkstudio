import { MapPin } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { IndexLink, Rebus, container, iconProps } from "./brand";
import { Scene3D } from "./Scene3D";
import { company } from "@/data/site";
import { PeopleGrid } from "./contact/people";
import { ContactTools } from "./contact/ContactTools";
import { ContactBrief } from "./contact/ContactBrief";

const copy = {
  cs: {
    eyebrow: "Kontakt",
    title: ["Napište nám,", "ozveme se do 24 hodin."],
    lead: "Lowkey Studio jsme dva jednatelé, Denis a Ondřej. Mluvíte přímo s námi, ne s obchodníkem. Sídlíme v Praze, pracujeme na dálku i osobně.",
    people: "Kdo jsme",
    studioMail: "Společný e-mail",
    soon: "připravujeme",
    place: "Praha, Česká republika",
    tools: "Čtyři cesty, jak začít",
    brief: "Zadání",
    more: "Raději jinak?",
    links: [
      { to: "/rezervace", label: "Rezervovat 15minutový hovor" },
      { to: "/poptavka", label: "Spočítat orientační cenu" },
      { to: "/klient", label: "Klientská zóna" },
    ],
  },
  en: {
    eyebrow: "Contact",
    title: ["Tell us what you need,", "we reply within 24 hours."],
    lead: "Lowkey Studio is two managing directors, Denis and Ondřej. You talk to us directly, not to a salesperson. Based in Prague, working remotely and in person.",
    people: "Who we are",
    studioMail: "Studio email",
    soon: "coming soon",
    place: "Prague, Czech Republic",
    tools: "Four ways to start",
    brief: "Brief",
    more: "Prefer another way?",
    links: [{ to: "/en/contact", label: "Four ways to start" }],
  },
};

/**
 * Contact as a page (/contact, /en/contact) or as the last section of the home page.
 * The page adds the four tools; both show the two founders and the brief form.
 */
export function Contact({ asPage = false }: { asPage?: boolean }) {
  const lang = useLang();
  const en = lang === "en";
  const t = copy[lang];
  const H = asPage ? "h1" : "h2";

  return (
    <section id="contact" className={asPage ? "" : "border-t border-line"}>
      <div className={`${container} ${asPage ? "pt-36 pb-16 lg:pt-44 lg:pb-24" : "py-16 sm:py-[104px]"}`}>
        {/* Intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-8">
            <H className={`${asPage ? "t-h1" : "t-h2"} mt-6 max-w-[18ch]`}>
              {t.title[0].split(" ").slice(0, -1).join(" ")}{" "}
              <span className="whitespace-nowrap">{t.title[0].split(" ").at(-1)}<Rebus fill="tomato" icon="arrow" /></span> {t.title[1]}
            </H>
            <p className="t-body t-body-lg mt-6 max-w-[56ch] text-muted-foreground">{t.lead}</p>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <Scene3D variant="contact" start="top 95%" end="center 45%" className="h-64 lg:h-72" />
          </div>
        </div>

        {/* Two equal managing directors */}
        <div className="mt-16 lg:mt-24">
          <h2 className="sr-only">{t.people}</h2>
          <PeopleGrid lang={lang} headingLevel={3} />
          <dl className="mt-6 flex flex-col gap-x-10 gap-y-2 border-y border-line py-4 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-3">
              <dt className="label">{t.studioMail}</dt>
              <dd className="flex min-h-11 items-center gap-3 text-[17px]">
                {company.emailIsPlaceholder ? (
                  <>
                    <span className="text-muted-foreground">{company.email}</span>
                    <span className="label border border-dashed border-line px-2 py-0.5">{t.soon}</span>
                  </>
                ) : (
                  <a href={`mailto:${company.email}`} className="font-medium underline decoration-line underline-offset-4 hover:decoration-foreground">{company.email}</a>
                )}
              </dd>
            </div>
            <div className="flex min-h-11 items-center gap-3 text-[17px]">
              <MapPin size={16} {...iconProps} aria-hidden="true" className="text-muted-foreground" />
              <span>{t.place}</span>
            </div>
          </dl>
        </div>

        {/* Four tools (page only) */}
        {asPage && (
          <div className="mt-16 lg:mt-24">
            <h2 className="sr-only">{t.tools}</h2>
            <div className="mt-6">
              <ContactTools lang={lang} briefAnchor="#brief" />
            </div>
          </div>
        )}

        {/* The brief form */}
        <div id="brief" className="mt-16 scroll-mt-28 lg:mt-24">
          <h2 className="sr-only">{t.brief}</h2>
          <ContactBrief lang={lang} idPrefix="brief" headingLevel={asPage ? 2 : 3} n={asPage ? "03" : "02"} />
        </div>

        {!asPage && !en && (
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-1">
            <span className="label">{t.more}</span>
            {t.links.map((l, i) => (
              <IndexLink key={l.to} n={i + 1} to={l.to}>{l.label}</IndexLink>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
