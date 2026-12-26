import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Logo } from "@/components/Logo";
import { Blinds } from "@/components/brand";
import type { Person } from "@/data/site";
import type { Lang } from "@/lib/contract";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * A founder as one large portrait with the name and role set into it; the whole picture links
 * to that person's own site. Without a photo the studio's light and monogram stand in.
 * It is uncovered once from below while the picture settles; reduced motion shows it as is.
 */
export function FounderPortrait({ person, lang, delay = 0 }: { person: Person; lang: Lang; delay?: number }) {
  const root = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({ delay, defaults: { ease: "expo.out", duration: 1.3 }, scrollTrigger: { trigger: root.current, start: "top 80%", once: true } })
          .fromTo(q(".founder-frame"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" }, 0)
          .from(q(".founder-picture"), { scale: 1.15, clearProps: "transform" }, 0)
          .from(q(".founder-caption"), { y: 24, autoAlpha: 0, duration: 0.9, clearProps: "transform,opacity,visibility" }, 0.35);
      });
    },
    { scope: root },
  );

  return (
    <a ref={root} href={person.site.href} target="_blank" rel="noopener noreferrer" className="founder"
      aria-label={`${person.name} ${person.role[lang]} ${person.site.label}`}>
      <span className="founder-frame">
        <span className="founder-picture">
          {person.photo ? (
            <img src={person.photo} alt="" width={800} height={1000} loading="lazy" decoding="async" />
          ) : (
            <>
              <Blinds fade="none" className="!absolute inset-0" />
              <span className="founder-mark">
                <Logo variant="monogram" title="" style={{ width: "56%", height: "auto", aspectRatio: "252 / 96" }} />
              </span>
            </>
          )}
        </span>
        <span className={`founder-caption ${person.photo ? "founder-caption-photo" : ""}`}>
          <span>
            <span className="t-h3 block">{person.name}</span>
            <span className="mt-1 block text-[0.9375rem]">{person.role[lang]}</span>
          </span>
          <span className="founder-site">{person.site.label}</span>
        </span>
      </span>
    </a>
  );
}
