import { Navigate, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { ToolShelf } from "@/components/ToolShelf";
import { SplitButton, Tile, TicksButton, container } from "@/components/brand";
import type { SceneVariant } from "@/components/three/scenes";
import { CheckList, ClosingCta, ExampleProjects, FaqList, IndexRows, PageHero, PriceBlock, SectionHead, Steps, sectionY } from "@/components/landing";
import { industryBySlug, metaForPath, serviceBySlug, services, type ServiceSlug } from "@/data/pages";
import { serviceLead, useSceneAccent, leadStyle } from "@/components/services/accents";

const sceneFor: Record<ServiceSlug, SceneVariant> = {
  weby: "svc-web",
  "mobilni-aplikace": "svc-app",
  "interni-systemy": "svc-system",
};

export function ServiceDetailPage() {
  const { slug } = useParams();
  const s = serviceBySlug(slug);
  useSceneAccent(s ? serviceLead[s.slug] : "tomato");
  if (!s) return <Navigate to="/services" replace />;
  const meta = metaForPath(`/sluzby/${s.slug}`)!;
  const others = services.filter((o) => o.slug !== s.slug);
  const lead = serviceLead[s.slug];

  return (
    <div style={leadStyle(lead)}>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen">
        <PageHero
          crumbs={[{ name: "Služby", to: "/services" }, { name: s.name }]}
          title={s.h1}
          intro={s.intro}
          actions={
            <>
              <SplitButton to={s.inquiry}>Zadat poptávku</SplitButton>
              <TicksButton to="/contact">Napsat nebo zavolat</TicksButton>
            </>
          }
          aside={<Scene3D variant={sceneFor[s.slug]} start="top 80%" end="bottom 30%" className="h-64 sm:h-80 lg:h-[30rem]" />}
        >
          <PriceBlock className="mt-10 max-w-md" price={s.price} note={s.priceNote} />
        </PageHero>

        <section className={sectionY} aria-labelledby="includes">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="includes" n="01" label="Rozsah" title="Co dostanete" />
            <div className="lg:col-span-8"><CheckList items={s.includes} label={`Co obsahuje: ${s.name}`} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="process">
          <div className={container}>
            <SectionHead id="process" n="02" label="Postup" title="Jak to probíhá" />
            <div className="mt-12"><Steps steps={s.process} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="try">
          <div className={container}>
            <SectionHead
              id="try"
              n="03"
              label="Zdarma"
              title="Než se rozhodnete"
              text="Proklikejte si hotové ukázky, nechte si zdarma změřit současný web nebo si rovnou vyberte čas na hovor."
            />
            <ToolShelf className="mt-12" label="Ukázky, nástroje a péče o web" items={["ukazky", "audit", "rezervace", "pece"]} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="examples">
          <div className={container}>
            <SectionHead id="examples" n="04" label="Z praxe" title="Ukázky z praxe" />
            <div className="mt-12"><ExampleProjects titles={s.projects} note={s.projectsNote} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="industries">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="industries" n="05" label="Obory" title="Pro koho to stavíme nejčastěji" />
            <div className="lg:col-span-8">
              <IndexRows
                label="Obory"
                items={s.industries
                  .map((sl) => industryBySlug(sl))
                  .filter((i): i is NonNullable<typeof i> => !!i)
                  .map((i) => ({ to: `/obory/${i.slug}`, title: i.name, text: i.teaser }))}
              />
            </div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6`}>
            <SectionHead className="lg:col-span-4" id="faq" n="06" label="Otázky" title="Časté otázky" />
            <div className="lg:col-span-8"><FaqList faq={s.faq} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="other">
          <div className={container}>
            <SectionHead id="other" n="07" label="Služby" title="Další služby" />
            <div className="mt-12">
              <IndexRows
                label="Další služby"
                items={[
                  ...others.map((o) => ({ to: `/sluzby/${o.slug}`, title: o.name, meta: o.price, lead: <Tile accent={serviceLead[o.slug]} size={22} /> })),
                  { to: "/sluzby/pece-o-web", title: "Péče o web", meta: "měsíční paušál", lead: <Tile accent="butter" size={22} /> },
                ]}
              />
            </div>
          </div>
        </section>

        <ClosingCta
          title="Probereme to na krátkém hovoru"
          text="Napište, co potřebujete. Do 24 hodin se vám ozveme s orientační cenou."
          to={s.inquiry}
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </div>
  );
}
