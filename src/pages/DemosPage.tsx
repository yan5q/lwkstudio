import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Rebus, container } from "@/components/brand";
import { ArrowTile, ClosingCta, PageHero } from "@/components/landing";
import { demos } from "@/data/demos";
import { metaForPath } from "@/data/pages";

/**
 * How the demos hang on the wall, in the order of `demos`: rows of narrow + wide, wide + narrow,
 * one across, and back. Narrow ones show the left side of the site, so sites with a centred
 * headline (gastro) need a wide place.
 */
const wall = ["narrow", "wide", "wide", "narrow", "full", "narrow", "wide", "wide", "narrow"] as const;

export function DemosPage() {
  const meta = metaForPath("/ukazky")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen">
        <PageHero
          light={false}
          title={<>Weby, které si <Rebus fill="cobalt" icon="cursor" /> proklikáte</>}
          intro="Vyzkoušejte si, jak může fungovat web pro váš obor: rezervace, košík, kalkulačka nebo kalendář. Firmy v ukázkách jsou smyšlené a formuláře nic neodesílají."
        />

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="list">
          <div className={container}>
            <h2 id="list" className="sr-only">Ukázky podle oboru</h2>
            <ul className="demo-grid">
              {demos.map((d, i) => {
                return (
                  <li key={d.slug} className={`demo-${wall[i % wall.length]}`}>
                    <Link to={`/ukazky/${d.slug}`} className="arrow-host demo-link">
                      <span className={`demo-field bg-tile-${d.accent}`}>
                        <img src={`/ukazky/${d.slug}.jpg`} alt="" width={1280} height={800} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                      </span>
                      <span className="mt-5 flex items-start justify-between gap-6">
                        <span>
                          <h3 className="t-h3">{d.business}</h3>
                          <span className="mt-1.5 block leading-[1.5]">{d.kind}</span>
                        </span>
                        <ArrowTile accent={d.accent} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <ClosingCta
          title="Chcete něco podobného pro svou firmu?"
          text="Ukázky jsou výchozí bod. Váš web postavíme podle toho, jak pracujete vy, s vašimi texty a fotkami."
          to="/poptavka"
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </>
  );
}
