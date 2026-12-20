import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Rebus, Tag, iconProps, container } from "@/components/brand";
import { ClosingCta, PageHero } from "@/components/landing";
import { demos } from "@/data/demos";
import { industryBySlug, metaForPath } from "@/data/pages";

export function DemosPage() {
  const meta = metaForPath("/ukazky")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen">
        <PageHero
          title={<>Weby, které si <Rebus fill="cobalt" icon="cursor" /> proklikáte</>}
          intro="Vyzkoušejte si, jak může fungovat web pro váš obor: rezervace, košík, kalkulačka nebo kalendář. Firmy v ukázkách jsou smyšlené a formuláře nic neodesílají."
        />

        <section className="pb-16 sm:pb-[104px]" aria-labelledby="list">
          <div className={container}>
            <h2 id="list" className="sr-only">Ukázky podle oboru</h2>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {demos.map((d, i) => {
                const ind = industryBySlug(d.slug)!;
                return (
                  <li key={d.slug}>
                    <Link
                      to={`/ukazky/${d.slug}`}
                      className="group flex h-full flex-col border border-line bg-card transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-foreground active:scale-[0.985]"
                    >
                      {/* the demo keeps its own colours: the card only frames its screenshot */}
                      <div className="relative overflow-hidden border-b border-line" style={{ background: d.swatch[0] }}>
                        <img
                          src={`/ukazky/${d.slug}.jpg`}
                          alt=""
                          width={1280}
                          height={800}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                        />
                        <span className="absolute left-3 top-3"><Tag accent="charcoal">{ind.name}</Tag></span>
                      </div>
                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-mono text-[13px] tabular-nums text-accent-text">[{String(i + 1).padStart(2, "0")}]</p>
                            <h3 className="mt-3 font-sans text-xl font-semibold text-foreground">{d.business}</h3>
                            <p className="mt-1 leading-[1.5] text-muted-foreground">{d.kind}</p>
                          </div>
                          <ArrowUpRight
                            size={20}
                            {...iconProps}
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-muted-foreground transition-transform duration-150 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                          />
                        </div>
                        <ul className="mt-5 space-y-1.5 border-t border-line pt-4 text-[15px] leading-[1.5] text-muted-foreground">
                          {d.tryIt.map((t) => (
                            <li key={t} className="flex items-baseline gap-2.5">
                              <span aria-hidden="true" className="inline-block h-1.5 w-1.5 shrink-0 -translate-y-px bg-lead" />
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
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
