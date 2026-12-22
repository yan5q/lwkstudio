import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { IndexLink, SplitButton, container } from "@/components/brand";
import { lp, useLang } from "@/lib/i18n";

const copy = {
  cs: {
    title: "Tuhle stránku tu nemáme",
    text: "Možná se přestěhovala, nebo je v adrese překlep. Zkuste to z úvodní stránky, nebo rovnou tam, kam lidé chodí nejčastěji.",
    home: "Na úvodní stránku",
    links: [
      { to: "/services", label: "Služby a ceny" },
      { to: "/projects", label: "Projekty" },
      { to: "/contact", label: "Kontakt" },
    ],
  },
  en: {
    title: "We don't have this page",
    text: "It may have moved, or there's a typo in the address. Start from the home page, or go straight to one of these.",
    home: "Go to the home page",
    links: [
      { to: "/en/services", label: "Services and pricing" },
      { to: "/en/projects", label: "Work" },
      { to: "/en/contact", label: "Contact" },
    ],
  },
};

export function NotFoundPage() {
  const lang = useLang();
  const t = copy[lang];
  return (
    <>
      <Navbar />
      <SEO title={t.title} description={t.text} noindex />
      <main className={`${container} min-h-[70svh] pt-36 pb-24 lg:pt-44`}>
        <p className="label">404</p>
        <h1 className="t-h1 mt-6 max-w-[16ch] text-foreground">{t.title}</h1>
        <p className="t-body t-body-lg mt-6 max-w-[52ch] text-muted-foreground">{t.text}</p>
        <div className="mt-10">
          <SplitButton to={lp("/", lang)}>{t.home}</SplitButton>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1">
          {t.links.map((l, i) => (
            <IndexLink key={l.to} n={i + 1} to={l.to}>{l.label}</IndexLink>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
