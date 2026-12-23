import { SectionHeader } from "./SectionHeader";
import { useLang } from "@/lib/i18n";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** small remark after the role, e.g. that the text is a translation */
  note?: string;
};

// Skutečné recenze od klientů. Dokud je seznam prázdný, sekce se na webu
// nezobrazuje. Novou recenzi přidej jako další objekt do pole.
const testimonials: Testimonial[] = [
  {
    quote:
      "Spolupráce s Denisem byla skvělá, vše se mnou řešil obratem, i když jsem ho zahltil úkoly a požadavky. Konečná práce odpovídala přesně mým představám a byl jsem maximálně spokojený, mohu jen doporučit. Jeho weby vypadají moderně, přehledně a poradí vám, jak správně kombinovat designové prvky s textem, aby web odpovídal všem standardům, i když jim sami například nerozumíte.",
    name: "Vojta Tuturil",
    role: "Realitní makléř, Praha",
  },
];

// English translation of the same reviews, in the same order. Marked as translated on the page.
const testimonialsEn: Testimonial[] = [
  {
    quote:
      "Working with Denis was great. He handled everything right away, even when I swamped him with tasks and requests. The final result was exactly what I had in mind and I was completely satisfied. I can only recommend him. His websites look modern and clean, and he'll show you how to combine design and text so the site meets every standard, even the ones you don't understand yourself.",
    name: "Vojta Tuturil",
    role: "Real estate agent, Prague",
    note: "Translated from Czech",
  },
];

/** What clients say: the heading on the left, their words as plain large text on the right. */
export function Testimonials() {
  const en = useLang() === "en";
  const list = en ? testimonialsEn : testimonials;
  if (list.length === 0) return null;

  return (
    <section id="testimonials" className="border-t border-border py-16 sm:py-20 lg:py-24">
      {/* same 5 / 7 split as the founders above, so the text starts on the same line as the portraits */}
      <div className="mx-auto grid w-full max-w-(--page-max) grid-cols-1 px-(--gutter) lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <SectionHeader title={en ? "What clients say" : "Co říkají klienti"} />
        </div>
        <div className="space-y-14 lg:col-span-7">
          {list.map((item) => (
            <figure key={item.name}>
              <blockquote className="text-pretty text-xl leading-[1.45] sm:text-2xl sm:leading-[1.4]">
                {/* the opening mark hangs outside the text edge */}
                <p className="-indent-[0.45em]">{en ? `“${item.quote}”` : `„${item.quote}“`}</p>
              </blockquote>
              <figcaption className="mt-8">
                <p className="font-semibold">{item.name}</p>
                <p>{item.role}{item.note && `. ${item.note}.`}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
