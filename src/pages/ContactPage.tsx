import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Contact } from "@/components/Contact";
import { useLang } from "@/lib/i18n";

export function ContactPage() {
  const en = useLang() === "en";
  return (
    <>
      <Navbar />
      {en ? (
        <SEO
          title="Contact"
          description="Lowkey Studio, Prague. Talk directly to the two managing directors, Denis Řezníček and Ondřej Jansa. Book a 15-minute call, see a ballpark price or send a short brief. We reply within 24 hours."
          keywords="contact, web studio Prague, website quote, web app, mobile app, Lowkey Studio"
        />
      ) : (
        <SEO
          title="Kontakt"
          description="Lowkey Studio, Praha. Mluvíte přímo s jednateli, Denisem Řezníčkem a Ondřejem Jansou. Zarezervujte si 15minutový hovor, spočítejte si cenu nebo pošlete krátké zadání. Odpovíme do 24 hodin."
          keywords="kontakt, webové studio Praha, poptávka webu, cena webu, mobilní aplikace, Lowkey Studio"
        />
      )}
      <main className="min-h-screen" role="main">
        <Contact asPage />
      </main>
      <Footer />
    </>
  );
}
