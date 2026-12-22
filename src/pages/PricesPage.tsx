/** /cenik: every starting price in one table, what moves it, and when it is paid. */
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SplitButton, TicksButton, container } from "@/components/brand";
import { ClosingCta, FaqList, PageHero, SectionHead, sectionY } from "@/components/landing";
import { priceFaq, priceMeta, priceRows, webExtras } from "@/data/prices";
import { metaForPath } from "@/data/pages";
import { formatKc } from "@/lib/estimate";

export function PricesPage() {
  const meta = metaForPath("/cenik")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen">
        <PageHero
          crumbs={[{ name: "Služby", to: "/services" }, { name: "Ceník" }]}
          title={priceMeta.h1}
          intro="Tady jsou všechny ceny pohromadě. Přesnou a pevnou cenu dostanete po krátkém hovoru, dřív než začneme pracovat."
          actions={
            <>
              <SplitButton to="/poptavka">Spočítat cenu</SplitButton>
              <TicksButton to="/rezervace">Rezervovat hovor</TicksButton>
            </>
          }
        />

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="table">
          <div className={container}>
            <h2 id="table" className="sr-only">Přehled cen</h2>
            {/* a real table from sm up; on phones each row stacks */}
            <table className="block w-full border-b border-line text-left sm:table">
              <thead className="hidden sm:table-header-group">
                <tr>
                  <th scope="col" className="label pb-4 pr-6 font-normal">Co potřebujete</th>
                  <th scope="col" className="label pb-4 pr-6 font-normal">Cena od</th>
                  <th scope="col" className="label pb-4 font-normal">Obvyklý menší projekt</th>
                </tr>
              </thead>
              <tbody className="block sm:table-row-group">
                {priceRows.map((r) => (
                  <tr key={r.id} className="block border-t border-line py-6 sm:table-row sm:py-0">
                    <th scope="row" className="block font-normal sm:table-cell sm:w-[44%] sm:py-6 sm:pr-10 sm:align-top">
                      <Link to={r.page} className="text-xl font-semibold text-foreground underline-offset-4 hover:underline">{r.title}</Link>
                      <span className="mt-2 block max-w-[44ch] leading-[1.5] text-muted-foreground">{r.text}</span>
                    </th>
                    <td className="mt-4 block whitespace-nowrap font-mono text-2xl tabular-nums text-foreground sm:mt-0 sm:table-cell sm:py-6 sm:pr-10 sm:align-top">
                      {formatKc(r.from)}
                      {r.monthly && <span className="ml-2 text-sm text-muted-foreground">měsíčně</span>}
                    </td>
                    <td className="mt-3 block sm:mt-0 sm:table-cell sm:py-6 sm:align-top">
                      {r.typical ? (
                        <>
                          <span className="block font-mono tabular-nums text-foreground">{r.typical}</span>
                          <span className="mt-1 block text-[15px] text-muted-foreground">{r.typicalNote}</span>
                        </>
                      ) : (
                        <Link to={r.page} className="font-medium text-foreground underline underline-offset-4">Porovnat balíčky</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-6 max-w-2xl text-muted-foreground">Ceny jsou orientační. Závazná je až nabídka, kterou spolu odsouhlasíme.</p>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="extras">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead
              className="lg:col-span-4"
              id="extras"
              title="Co cenu webu zvyšuje"
              text="Orientační příplatky za funkce navíc. Které potřebujete, zjistíme spolu na hovoru."
            />
            <dl className="border-b border-line lg:col-span-8">
              {webExtras.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-6 border-t border-line py-4">
                  <dt className="text-foreground">
                    {f.label}
                    {f.hint && <span className="mt-1 block text-[15px] text-muted-foreground">{f.hint}</span>}
                  </dt>
                  <dd className="shrink-0 font-mono tabular-nums text-foreground">+ {formatKc(f.price)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="faq" title="Otázky k ceně" />
            <div className="lg:col-span-8">
              <FaqList faq={priceFaq} />
            </div>
          </div>
        </section>

        <ClosingCta
          title="Spočítejte si svůj projekt"
          text="Pět krátkých otázek a orientační cenu vidíte hned. Nezávazně."
          to="/poptavka"
          label="Spočítat cenu"
        />
      </main>
      <Footer />
    </>
  );
}
