import { Star } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { Tag, iconProps } from "./brand";
import { useLang } from "@/lib/i18n";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  project?: string;
  rating: number; // 1–5
};

// Skutečné recenze od klientů. Dokud je seznam prázdný, sekce se na webu
// nezobrazuje. Novou recenzi přidej jako další objekt do pole.
const testimonials: Testimonial[] = [
  {
    quote:
      "Spolupráce s Denisem byla skvělá, vše se mnou řešil obratem, i když jsem ho zahltil úkoly a požadavky. Konečná práce odpovídala přesně mým představám a byl jsem maximálně spokojený, mohu jen doporučit. Jeho weby vypadají moderně, přehledně a poradí vám, jak správně kombinovat designové prvky s textem, aby web odpovídal všem standardům, i když jim sami například nerozumíte.",
    name: "Vojta Tuturil",
    role: "Realitní makléř, Praha",
    project: "Web pro realitního makléře",
    rating: 5,
  },
];

// English translation of the same reviews, in the same order. Marked as translated on the page.
const testimonialsEn: Testimonial[] = [
  {
    quote:
      "Working with Denis was great. He handled everything right away, even when I swamped him with tasks and requests. The final result was exactly what I had in mind and I was completely satisfied. I can only recommend him. His websites look modern and clean, and he'll show you how to combine design and text so the site meets every standard, even the ones you don't understand yourself.",
    name: "Vojta Tuturil",
    role: "Real estate agent, Prague",
    project: "Real estate agent website, translated from Czech",
    rating: 5,
  },
];

function Rating({ value }: { value: number }) {
  const en = useLang() === "en";
  return (
    <div className="flex items-center gap-1" role="img" aria-label={en ? `Rated ${value} out of 5` : `Hodnocení ${value} z 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`inline-flex h-5 w-5 items-center justify-center ${i < value ? "bg-butter text-charcoal" : "border border-border text-muted-foreground"}`}
        >
          <Star size={12} {...iconProps} className={i < value ? "fill-current" : ""} />
        </span>
      ))}
      <span className="label tabular ml-2">{value}/5</span>
    </div>
  );
}

export function Testimonials() {
  const en = useLang() === "en";
  const list = en ? testimonialsEn : testimonials;
  if (list.length === 0) return null;
  const single = list.length === 1;

  return (
    <section id="testimonials" className="border-t border-border py-16 sm:py-[104px] lg:py-[136px]">
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <SectionHeader n="05" label={en ? "References" : "Reference"} title={en ? "What clients say" : "Co říkají klienti"} />

        <div className={single ? "" : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"}>
          {list.map((item) => (
            <figure
              key={item.name}
              className={`relative flex flex-col overflow-hidden border border-border bg-card ${
                single ? "lg:grid lg:grid-cols-12" : ""
              }`}
            >
              <figcaption
                className={
                  single
                    ? "order-first border-b border-border p-6 sm:p-10 lg:col-span-4 lg:border-b-0 lg:border-r"
                    : "order-last border-t border-border p-6"
                }
              >
                <Rating value={item.rating} />
                <p className="mt-6 font-semibold text-foreground">{item.name}</p>
                <p className="mt-1 text-muted-foreground">{item.role}</p>
                {item.project && (
                  <div className="mt-5">
                    <Tag accent="line">{item.project}</Tag>
                  </div>
                )}
              </figcaption>
              <blockquote className={`${single ? "p-6 sm:p-10 lg:col-span-8 lg:p-14" : "p-6"}`}>
                <span aria-hidden="true" className="block font-display text-6xl font-bold leading-[.6] text-accent-text">
                  {en ? "“" : "„"}
                </span>
                <p
                  className={`mt-4 text-foreground ${
                    single ? "text-xl leading-[1.5] sm:text-2xl sm:leading-[1.45]" : "leading-[1.6]"
                  }`}
                >
                  {item.quote}
                </p>
              </blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
