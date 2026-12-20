/**
 * Footer: charcoal block (dark mode twin of the page), the studio lockup,
 * both founders with links to their own sites, index links, legal.
 * Anything that does not fit the five nav links lives here.
 */
import { Link } from "react-router-dom";
import { lp, useLang } from "@/lib/i18n";
import { company, people } from "@/data/site";
import { Logo, MonogramTile } from "./Logo";
import { Blinds, IndexLink, container } from "./brand";

const copy = {
  cs: {
    pitch: "Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy. Dva vývojáři, jedno studio, cena předem.",
    studio: "Studio",
    tools: "Nástroje",
    founders: "Jednatelé",
    links: [
      { label: "Služby", href: "/services" },
      { label: "Projekty", href: "/projects" },
      { label: "Obory", href: "/obory" },
      { label: "Ukázky", href: "/ukazky" },
      { label: "Studio", href: "/about" },
      { label: "Blog", href: "/blog" },
    ],
    toolLinks: [
      { label: "Kalkulačka ceny", href: "/poptavka" },
      { label: "Rezervace hovoru", href: "/rezervace" },
      { label: "Audit webu zdarma", href: "/audit-webu" },
      { label: "Kolik vás stojí starý web", href: "/kalkulacka" },
      { label: "Péče o web", href: "/sluzby/pece-o-web" },
      { label: "Klientská zóna", href: "/klient" },
    ],
    ownSite: "Vlastní web",
    placeholder: "doplníme",
    legalNav: "Právní dokumenty",
    footerNav: "Odkazy v patičce",
  },
  en: {
    pitch: "We design and build websites, apps and automations for small businesses. Two developers, one studio, a fixed price up front.",
    studio: "Studio",
    tools: "More",
    founders: "Managing directors",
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
    ownSite: "Own site",
    placeholder: "coming soon",
    legalNav: "Legal documents, in Czech",
    footerNav: "Footer links",
  },
};

const legalLinks = [
  { href: "/zasady-ochrany-osobnich-udaju.html", cs: "Ochrana osobních údajů", en: "Privacy (CZ)" },
  { href: "/obchodni-podminky.html", cs: "Obchodní podmínky", en: "Terms (CZ)" },
  { href: "/zasady-pouzivani-cookies.html", cs: "Cookies", en: "Cookies (CZ)" },
  { href: "/gdpr-informace.html", cs: "GDPR", en: "GDPR (CZ)" },
];

export function Footer() {
  const lang = useLang();
  const t = copy[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="dark relative overflow-hidden bg-charcoal text-paper" role="contentinfo">
      <Blinds bands={8} fade="left" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/4 opacity-60 xl:block" />
      <div className={`relative ${container} pb-10 pt-20 lg:pt-28`}>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to={lp("/", lang)} aria-label="Lowkey Studio" className="inline-block">
              <Logo variant="lockupA" height={88} title="" />
            </Link>
            <p className="mt-8 max-w-md text-muted-foreground">{t.pitch}</p>
            <a
              href={`mailto:${company.email}`}
              className="mt-6 inline-flex min-h-11 items-center font-mono text-sm text-paper underline-offset-4 hover:underline"
            >
              {company.email}
            </a>
          </div>

          <nav aria-label={t.footerNav} className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <p className="label mb-3">{t.studio}</p>
              <ul>
                {t.links.map((l, i) => (
                  <li key={l.href}>
                    <IndexLink to={l.href} n={i + 1}>{l.label}</IndexLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-3">{t.tools}</p>
              <ul>
                {t.toolLinks.map((l) => (
                  <li key={l.href}>
                    <IndexLink to={l.href}>{l.label}</IndexLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="lg:col-span-3">
            <p className="label mb-3">{t.founders}</p>
            <ul className="flex flex-col gap-6">
              {people.map((p) => (
                <li key={p.id} className="flex gap-4">
                  <MonogramTile size={40} tone={p.accent} round />
                  <div className="text-sm">
                    <p className="font-medium text-paper">{p.name}</p>
                    <p className="text-muted-foreground">{p.role[lang]}</p>
                    <a href={p.site.href} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-8 items-center font-mono text-xs text-paper underline-offset-4 hover:underline">
                      {p.site.label} ↗
                    </a>
                    {p.phoneHref ? (
                      <a href={p.phoneHref} className="block font-mono text-xs text-muted-foreground hover:text-paper">{p.phone}</a>
                    ) : (
                      <span className="block font-mono text-xs text-muted-foreground">{p.phone} ({t.placeholder})</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
          <p className="label">© {year} {company.name} · {company.city[lang]}</p>
          <nav aria-label={t.legalNav} className="flex flex-wrap gap-x-5">
            {legalLinks.map((l) => (
              <a key={l.href} href={l.href} hrefLang="cs" className="label inline-flex min-h-11 items-center hover:text-paper md:min-h-0">
                {l[lang]}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
