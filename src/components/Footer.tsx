/**
 * Footer: links and direct contacts on top, then the wordmark across the full width as a row
 * of keys (see footer/KeyWordmark). Anything that does not fit the navbar lives here.
 */
import { Link } from "react-router-dom";
import { lp, useLang } from "@/lib/i18n";
import { company, people } from "@/data/site";
import { container } from "./brand";
import { KeyWordmark } from "./footer/KeyWordmark";

const copy = {
  cs: {
    pitch: "Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy. Dva vývojáři, jedno studio, cena předem.",
    studio: "Studio",
    tools: "Nástroje",
    contact: "Ozvěte se nám",
    home: "Lowkey Studio, úvodní stránka",
    links: [
      { label: "Služby", href: "/services" },
      { label: "Projekty", href: "/projects" },
      { label: "Obory", href: "/obory" },
      { label: "Ukázky", href: "/ukazky" },
      { label: "Studio", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Kontakt", href: "/contact" },
    ],
    toolLinks: [
      { label: "Ceník", href: "/cenik" },
      { label: "Kalkulačka ceny", href: "/poptavka" },
      { label: "Rezervace hovoru", href: "/rezervace" },
      { label: "Audit webu zdarma", href: "/audit-webu" },
      { label: "Kolik vás stojí starý web", href: "/kalkulacka" },
      { label: "Péče o web", href: "/sluzby/pece-o-web" },
      { label: "Klientská zóna", href: "/klient" },
    ],
    operator: "Provozuje",
    ico: "IČO",
    legalNav: "Právní dokumenty",
    footerNav: "Odkazy v patičce",
  },
  en: {
    pitch: "We design and build websites, apps and automations for small businesses. Two developers, one studio, a fixed price up front.",
    studio: "Studio",
    tools: "More",
    contact: "Get in touch",
    home: "Lowkey Studio, home page",
    links: [
      { label: "Services", href: "/en/services" },
      { label: "Work", href: "/en/projects" },
      { label: "Studio", href: "/en/about" },
      { label: "Contact", href: "/en/contact" },
    ],
    toolLinks: [
      { label: "Czech version", href: "/" },
      { label: "Client zone (CZ)", href: "/klient" },
    ],
    operator: "Operated by",
    ico: "company ID",
    legalNav: "Legal documents, in Czech",
    footerNav: "Footer links",
  },
};

const legalLinks = [
  { href: "/zasady-ochrany-osobnich-udaju", cs: "Ochrana osobních údajů", en: "Privacy (CZ)" },
  { href: "/obchodni-podminky", cs: "Obchodní podmínky", en: "Terms (CZ)" },
  { href: "/zasady-pouzivani-cookies", cs: "Cookies", en: "Cookies (CZ)" },
  { href: "/gdpr-informace", cs: "GDPR", en: "GDPR (CZ)" },
];

export function Footer() {
  const lang = useLang();
  const t = copy[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer dark relative overflow-hidden bg-charcoal text-paper" role="contentinfo">
      <div className={`${container} pt-16 lg:pt-20`}>
        <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
          <p className="footer-pitch lg:col-span-5">{t.pitch}</p>

          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[0.7fr_1.3fr_1.1fr] lg:col-span-7">
            <nav aria-label={t.footerNav} className="contents">
              {[
                { title: t.studio, links: t.links },
                { title: t.tools, links: t.toolLinks },
              ].map((group) => (
                <div key={group.title}>
                  <p className="footer-head">{group.title}</p>
                  <ul>
                    {group.links.map((l) => (
                      <li key={l.href} data-blog-link={l.href.endsWith("/blog") ? "" : undefined}>
                        <Link to={l.href} className="footer-link">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="col-span-2 md:col-span-1">
              <p className="footer-head">{t.contact}</p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-6 max-sm:text-[15px] md:grid-cols-1">
                {people.map((p) => (
                  <li key={p.id}>
                    <p className="py-1 font-medium">{p.name}</p>
                    {p.phoneHref && <a href={p.phoneHref} className="footer-link tabular">{p.phone}</a>}
                    <a href={`mailto:${p.email}`} className="footer-link">{p.email}</a>
                    <a href={p.site.href} target="_blank" rel="noopener" className="footer-link">{p.site.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-x-6 gap-y-3 text-[15px] md:flex-row md:items-center md:justify-between lg:mt-14">
          <p>© {year} {company.name}, {company.city[lang]}. {t.operator} {company.operator}, {t.ico} {company.ico}, {company.vat[lang]}</p>
          <nav aria-label={t.legalNav} className="flex flex-wrap gap-x-6">
            {legalLinks.map((l) => (
              <a key={l.href} href={l.href} hrefLang="cs" className="footer-link">{l[lang]}</a>
            ))}
          </nav>
        </div>

        <KeyWordmark to={lp("/", lang)} label={t.home} />
      </div>
    </footer>
  );
}
