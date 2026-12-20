import { Link, Navigate, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { ToolShelf } from "@/components/ToolShelf";
import { SplitButton, Tile, TicksButton, container } from "@/components/brand";
import type { SceneVariant } from "@/components/three/scenes";
import { CheckList, ClosingCta, ExampleProjects, FaqList, IndexRows, PageHero, SectionHead, Steps, sectionY } from "@/components/landing";
import { serviceLead, useSceneAccent, leadStyle } from "@/components/services/accents";
import { industries, industryBySlug, metaForPath, serviceBySlug } from "@/data/pages";
import { demoBySlug, inquiryForIndustry } from "@/data/demos";

/** Industries without a scene of their own borrow the closest one (scenes.ts lists the variants). */
const sceneAlias: Record<string, SceneVariant> = {
  "fitness-a-studia": "ind-salony-krasy",
  ordinace: "ind-prezentacni-weby",
  vinoteky: "ind-e-shopy",
};

export function IndustryPage() {
  const { slug } = useParams();
  const ind = industryBySlug(slug);
  useSceneAccent(ind ? serviceLead[ind.services[0]] : "tomato");
  if (!ind) return <Navigate to="/obory" replace />;
  const meta = metaForPath(`/obory/${ind.slug}`)!;
  const others = industries.filter((o) => o.slug !== ind.slug);
  // the wizard opens at the right project type and carries the industry into the email
  const inquiry = inquiryForIndustry(ind.slug);
  const demo = demoBySlug(ind.slug);
  const lead = serviceLead[ind.services[0]];
  const scene = sceneAlias[ind.slug] ?? (`ind-${ind.slug}` as SceneVariant);
  let n = 0;
  const next = () => String(++n).padStart(2, "0");

  return (
    <div style={leadStyle(lead)}>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen">
        <PageHero
          crumbs={[{ name: "Obory", to: "/obory" }, { name: ind.name }]}
          title={ind.h1}
          intro={ind.intro}
          actions={
            <>
              <SplitButton to={inquiry}>Zadat poptávku</SplitButton>
              {demo ? (
                <TicksButton to={`/ukazky/${demo.slug}`}>Vyzkoušet ukázku webu</TicksButton>
              ) : (
                <TicksButton to="/contact">Napsat nebo zavolat</TicksButton>
              )}
            </>
          }
          aside={<Scene3D variant={scene} start="top 80%" end="bottom 30%" className="h-64 sm:h-80 lg:h-[30rem]" />}
        />

        <section className={sectionY} aria-labelledby="needs">
          <div className={container}>
            <SectionHead id="needs" n={next()} label="Potřeby" title="Co od webu potřebujete" />
            <div className="mt-12"><Steps steps={ind.needs} numbered={false} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="features">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="features" n={next()} label="Funkce" title="Co může umět" />
            <div className="lg:col-span-8"><CheckList items={ind.features} label={`Funkce pro obor ${ind.name}`} /></div>
          </div>
        </section>

        {demo && (
          <section className={sectionY} aria-labelledby="demo">
            <div className={`${container} grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6`}>
              <div className="lg:col-span-5">
                <SectionHead
                  id="demo"
                  n={next()}
                  label="Ukázka"
                  title="Klikací ukázka"
                  text={`${demo.kind}. Vyzkoušejte si ho jako zákazník: ${demo.tryIt.map((t) => t.charAt(0).toLowerCase() + t.slice(1)).join(", ")}.`}
                />
                <p className="label mt-5 normal-case">{demo.business} je smyšlená firma a formuláře v ukázce nic neodesílají.</p>
                <TicksButton to={`/ukazky/${demo.slug}`} className="mt-8">Otevřít ukázku</TicksButton>
              </div>
              <Link
                to={`/ukazky/${demo.slug}`}
                className="group block overflow-hidden border border-line lg:col-span-7"
                style={{ background: demo.swatch[0] }}
                aria-label={`Otevřít ukázku ${demo.business}`}
              >
                <img
                  src={`/ukazky/${demo.slug}.jpg`}
                  alt=""
                  width={1280}
                  height={800}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                />
              </Link>
            </div>
          </section>
        )}

        {(ind.projects.length > 0 || ind.projectsNote) && (
          <section className={sectionY} aria-labelledby="examples">
            <div className={container}>
              <SectionHead id="examples" n={next()} label="Z praxe" title="Ukázky z praxe" />
              <div className="mt-12"><ExampleProjects titles={ind.projects} note={ind.projectsNote} /></div>
            </div>
          </section>
        )}

        <section className={sectionY} aria-labelledby="prices">
          <div className={container}>
            <SectionHead id="prices" n={next()} label="Ceny" title="Služby a ceny" />
            <div className="mt-12">
              <IndexRows
                label="Služby"
                items={ind.services.map((sl) => serviceBySlug(sl)!).map((s) => ({
                  to: `/sluzby/${s.slug}`,
                  title: s.name,
                  text: s.priceNote,
                  meta: s.price,
                  lead: <Tile accent={serviceLead[s.slug]} size={22} />,
                }))}
              />
            </div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="try">
          <div className={container}>
            <SectionHead
              id="try"
              n={next()}
              label="Zdarma"
              title="Zdarma a bez závazku"
              text="Zjistěte, jak si stojí váš současný web a kolik vás stojí, nebo si vyberte čas na krátký hovor."
            />
            <ToolShelf
              className="mt-12"
              label="Nástroje zdarma, hovor a péče o web"
              items={demo ? ["audit", "kalkulacka", "rezervace", "pece"] : ["ukazky", "audit", "kalkulacka", "rezervace"]}
            />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="faq" n={next()} label="Otázky" title="Časté otázky" />
            <div className="lg:col-span-8"><FaqList faq={ind.faq} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="other">
          <div className={container}>
            <SectionHead id="other" n={next()} label="Obory" title="Další obory" />
            <ul className="mt-12 flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    to={`/obory/${o.slug}`}
                    className="inline-flex h-11 items-center gap-2.5 border border-line bg-card pl-2 pr-4 text-[15px] font-medium text-foreground transition-colors duration-150 hover:border-foreground active:scale-[0.97]"
                  >
                    <Tile accent={serviceLead[o.services[0]]} size={22} />
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ClosingCta
          title="Řekněte nám, jak to máte vy"
          text="Krátký hovor stačí. Do 24 hodin se vám ozveme s orientační cenou."
          to={inquiry}
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </div>
  );
}
