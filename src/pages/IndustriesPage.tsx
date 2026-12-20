import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { Rebus, SplitButton, Tile, TicksButton, container } from "@/components/brand";
import { ClosingCta, IndexRows, PageHero } from "@/components/landing";
import { serviceLead } from "@/components/services/accents";
import { industries, metaForPath } from "@/data/pages";

export function IndustriesPage() {
  const meta = metaForPath("/obory")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen">
        <PageHero
          title={<>Weby <Rebus fill="pool" icon="cursor" /> a aplikace podle oboru</>}
          intro="Každý obor potřebuje od webu něco jiného. Vyberte ten svůj a podívejte se, co pro vás můžeme postavit a co už máme hotové."
          actions={
            <>
              <SplitButton to="/poptavka">Zadat poptávku</SplitButton>
              <TicksButton to="/ukazky">Vyzkoušet ukázky webů</TicksButton>
            </>
          }
          aside={<Scene3D variant="ind-prezentacni-weby" start="top 90%" end="top 20%" className="h-64 sm:h-80 lg:h-[28rem]" />}
        />

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="list">
          <div className={container}>
            <h2 id="list" className="sr-only">Obory</h2>
            <IndexRows
              columns={2}
              label="Obory"
              items={industries.map((ind) => ({
                to: `/obory/${ind.slug}`,
                title: ind.name,
                text: ind.teaser,
                lead: <Tile accent={serviceLead[ind.services[0]]} size={22} />,
              }))}
            />
          </div>
        </section>

        <ClosingCta
          title="Váš obor tu není?"
          text="Nevadí. Napište, co děláte a co má web umět. Zjistíme to a do 24 hodin se ozveme s orientační cenou."
          to="/poptavka"
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </>
  );
}
