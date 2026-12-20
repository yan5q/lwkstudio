import { SectionHeader } from "./SectionHeader";
import { IndexLink } from "./brand";
import { FounderCard } from "./home/FounderCard";
import { people } from "@/data/site";
import { studioWhy } from "@/data/home";
import { lp, useLang } from "@/lib/i18n";

/** Home "who we are": the two founders side by side, equal weight, and the way to the Studio page. */
export function About() {
  const lang = useLang();
  const en = lang === "en";
  return (
    <section id="about" className="border-t border-border py-16 sm:py-[104px] lg:py-[136px]">
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <SectionHeader
              n="04"
              label={en ? "Studio" : "Kdo jsme"}
              title={en ? "Two developers, one company" : "Dva vývojáři, jedna firma"}
            />
            <div className="-mt-4 max-w-xl space-y-4 text-lg leading-[1.5] text-muted-foreground">
              <p>{studioWhy[lang][0]}</p>
              <p>{studioWhy[lang][2]}</p>
            </div>
            <div className="mt-8">
              <IndexLink to={lp("/about", lang)}>{en ? "More about the studio" : "Víc o studiu"}</IndexLink>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7 lg:pt-2" aria-label={en ? "Founders" : "Zakladatelé"}>
            {people.map((p) => (
              <li key={p.id}>
                <FounderCard person={p} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
