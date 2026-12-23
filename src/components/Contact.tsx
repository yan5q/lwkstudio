import { MapPin } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Rebus, container, iconProps } from "./brand";
import { Scene3D } from "./Scene3D";
import { company } from "@/data/site";
import { PeopleGrid } from "./contact/people";
import { ContactTools } from "./contact/ContactTools";
import { ContactBrief } from "./contact/ContactBrief";

const copy = {
  cs: {
    title: ["Napište nám,", "ozveme se do 24 hodin."],
    lead: "Lowkey Studio jsme dva jednatelé, Denis a Ondřej. Mluvíte přímo s námi, ne s obchodníkem. Sídlíme v Praze, pracujeme na dálku i osobně.",
    people: "Kdo jsme",
    studioMail: "Společný e-mail",
    soon: "připravujeme",
    place: "Praha, Česká republika",
    tools: "Čtyři cesty, jak začít",
    brief: "Napište nám",
  },
  en: {
    title: ["Tell us what you need,", "we reply within 24 hours."],
    lead: "Lowkey Studio is two managing directors, Denis and Ondřej. You talk to us directly, not to a salesperson. Based in Prague, working remotely and in person.",
    people: "Who we are",
    studioMail: "Studio email",
    soon: "coming soon",
    place: "Prague, Czech Republic",
    tools: "Four ways to start",
    brief: "Write to us",
  },
};

/**
 * Contact as a page (/contact, /en/contact): intro, the two founders, four tools and the form.
 * On the home page it is only the form; its first sentence works as the heading.
 */
export function Contact({ asPage = false }: { asPage?: boolean }) {
  const lang = useLang();
  const t = copy[lang];

  if (!asPage) {
    return (
      <section id="contact">
        <div className={`${container} py-16 sm:py-20 lg:py-24`}>
          <h2 className="sr-only">{t.brief}</h2>
          <ContactBrief lang={lang} idPrefix="brief" />
        </div>
      </section>
    );
  }

  return (
    <section id="contact">
      <div className={`${container} pt-36 pb-16 lg:pt-44 lg:pb-24`}>
        {/* Intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-8">
            <h1 className="t-h1 mt-6 max-w-[18ch]">
              {t.title[0].split(" ").slice(0, -1).join(" ")}{" "}
              <span className="whitespace-nowrap">{t.title[0].split(" ").at(-1)}<Rebus fill="tomato" icon="arrow" /></span> {t.title[1]}
            </h1>
            <p className="t-body t-body-lg mt-6 max-w-[56ch]">{t.lead}</p>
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
                    <span>{company.email}</span>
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

        {/* Four tools */}
        <div className="mt-16 lg:mt-24">
          <h2 className="sr-only">{t.tools}</h2>
          <div className="mt-6">
            <ContactTools lang={lang} briefAnchor="#brief" />
          </div>
        </div>

        {/* The brief form */}
        <div id="brief" className="mt-16 scroll-mt-28 lg:mt-24">
          <h2 className="sr-only">{t.brief}</h2>
          <ContactBrief lang={lang} idPrefix="brief" />
        </div>
      </div>
    </section>
  );
}
