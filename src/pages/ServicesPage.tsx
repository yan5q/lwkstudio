import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { ToolShelf } from "@/components/ToolShelf";
import { Rebus, SplitButton, TicksButton, container } from "@/components/brand";
import { ClosingCta, IndexRows, PageHero, SectionHead, sectionY } from "@/components/landing";
import { PriceList } from "@/components/services/PriceList";
import { industries, metaForPath } from "@/data/pages";
import { enPricing, usd } from "@/data/pricing.en";
import { useLang } from "@/lib/i18n";

export function ServicesPage() {
  const en = useLang() === "en";
  const meta = metaForPath(en ? "/en/services" : "/services")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen" role="main">
        <PageHero
          title={
            en ? (
              <>What we <Rebus fill="tomato" icon="code" /> can build for you</>
            ) : (
              <>Co <Rebus fill="tomato" icon="code" /> pro vás postavíme</>
            )
          }
          intro={
            en
              ? "Websites, apps and custom projects for small businesses. Starting prices are below, in US dollars. You get a fixed quote before any work starts."
              : "Weby, aplikace a projekty na míru pro malé firmy. Orientační ceny najdete níže, pevnou cenu víte předem, ještě než začneme."
          }
          actions={
            en ? (
              <>
                <SplitButton to="/en/contact">Get a quote</SplitButton>
                <TicksButton to="/en/projects">See our work</TicksButton>
              </>
            ) : (
              <>
                <SplitButton to="/poptavka">Spočítat cenu</SplitButton>
                <TicksButton to="/rezervace">Rezervovat hovor</TicksButton>
              </>
            )
          }
        />

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="prices">
          <div className={container}>
            <h2 id="prices" className="sr-only">{en ? "Services and pricing" : "Služby a ceny"}</h2>
            <PriceList en={en} />
            {en && (
              <p className="mt-10 max-w-2xl text-lg leading-[1.55] text-muted-foreground">
                Changes to an existing site, fixes and maintenance: <span className="font-mono tabular-nums text-foreground">{usd(enPricing.hourly)}</span> an
                hour. Bigger projects always get a fixed quote first, so you know the full cost up front.
              </p>
            )}
          </div>
        </section>

        {!en && (
          <>
            <section className={sectionY} aria-labelledby="try">
              <div className={container}>
                <SectionHead
                  id="try"
                  n="02"
                  label="Zdarma"
                  title="Vyzkoušejte si to dřív, než nám napíšete"
                  text="Klikací ukázky webů, audit současného webu a odhad, kolik vás starý web stojí."
                />
                <ToolShelf className="mt-12" label="Ukázky a nástroje zdarma" items={["ukazky", "audit", "kalkulacka", "rezervace"]} />
              </div>
            </section>

            <section className={sectionY} aria-labelledby="industries">
              <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
                <SectionHead
                  className="lg:col-span-4"
                  id="industries"
                  n="03"
                  label="Podle oboru"
                  title="Co potřebuje váš obor"
                  text="Řemeslníci, gastro, ordinace nebo vinotéky. Každý obor chce od webu něco jiného."
                />
                <div className="lg:col-span-8">
                  <IndexRows
                    columns={2}
                    label="Obory"
                    items={industries.map((i) => ({ to: `/obory/${i.slug}`, title: i.name }))}
                  />
                </div>
              </div>
            </section>
          </>
        )}

        <ClosingCta
          title={en ? "Tell us what you need" : "Probereme to na krátkém hovoru"}
          text={
            en
              ? "Write a few lines about your project. Within 24 hours we get back to you with a ballpark price."
              : "Napište, co potřebujete. Do 24 hodin se vám ozveme s orientační cenou."
          }
          to={en ? "/en/contact" : "/poptavka"}
          label={en ? "Get a quote" : "Zadat poptávku"}
          secondary={en ? null : { to: "/contact", label: "Napsat nebo zavolat" }}
        />
      </main>
      <Footer />
    </>
  );
}
