/**
 * /dekujeme: the address Google Ads knows as "form sent". The forms confirm in place and only
 * report this address to Google (lib/analytics trackLead), so visitors rarely see this page.
 */
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { TicksButton, container } from "@/components/brand";

export function ThanksPage() {
  return (
    <>
      <Navbar />
      <SEO title="Děkujeme za zprávu" description="Vaše zpráva dorazila. Do 24 hodin se vám ozveme." noindex />
      <main className="min-h-[70vh]">
        <div className={`${container} pt-36 pb-16 lg:pt-44 lg:pb-[104px]`}>
          <h1 className="t-h1">Děkujeme za zprávu.</h1>
          <p className="t-body mt-6 max-w-[52ch]">Do 24 hodin se vám ozveme.</p>
          <div className="mt-8">
            <TicksButton to="/projects">Podívat se na naše projekty</TicksButton>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
