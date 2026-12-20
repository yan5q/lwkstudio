/**
 * Copy for the home page "who we are" block and the Studio (about) page.
 * People, contacts and placeholders live in site.ts; this file only adds the longer texts.
 */
import type { Person } from "./site";

type L = { cs: string; en: string };

export interface FounderStory {
  /** One-paragraph bio, written in the third person so it reads the same on both sites. */
  bio: L;
  /** Short facts, one line each. */
  facts: { cs: string[]; en: string[] };
}

export const founderStory: Record<Person["id"], FounderStory> = {
  denis: {
    bio: {
      cs: "K webovému vývoji se dostal před více než třemi lety, když zjistil, že ho baví spojení kreativity a logiky. Začínal jako samouk, pak přišly kurzy a praxe na projektech pro skutečné klienty. Stará se o weby, webové aplikace, automatizace a backend, nejraději v ekosystému Reactu, Next.js a TypeScriptu.",
      en: "He got into web development more than three years ago, when he found out how much he enjoys where creativity meets logic. He started self-taught, then learned through courses and real client projects. He looks after websites, web apps, automation and backend, preferably in the React, Next.js and TypeScript ecosystem.",
    },
    facts: {
      cs: ["Weby a webové aplikace", "Automatizace a backend", "React, Next.js, TypeScript"],
      en: ["Websites and web apps", "Automation and backend", "React, Next.js, TypeScript"],
    },
  },
  ondrej: {
    bio: {
      cs: "Designér a vývojář z Prahy. Navrhuje a staví weby, rozhraní a nástroje se strojovým učením: od UI/UX designu přes frontend a backend po ML. Na volné noze dělá weby od roku 2025, od roku 2026 je ML specialistou ve startupu, který zatím nevystupuje veřejně. Studuje kybernetickou bezpečnost na Smíchovské střední škole, kde zároveň učí prezentační dovednosti.",
      en: "Designer and developer in Prague. He designs and builds websites, interfaces and machine-learning tools, from UI/UX design through frontend and backend to ML. He has worked as a freelance web developer since 2025 and as an ML specialist at a stealth startup since 2026. He studies cybersecurity at Smíchovská střední škola, where he also teaches presentation skills.",
    },
    facts: {
      cs: ["UI/UX design", "Frontend a backend", "Strojové učení (ML)"],
      en: ["UI/UX design", "Frontend and backend", "Machine learning (ML)"],
    },
  },
};

/** Why the studio exists. Used on the home block (first paragraph) and the Studio page (all). */
export const studioWhy: { cs: string[]; en: string[] } = {
  cs: [
    "Lowkey Studio jsme založili dva vývojáři, Denis Řezníček a Ondřej Jansa. Oba jsme jednatelé, rovným dílem. Jeden se víc věnuje webům, aplikacím a automatizacím, druhý designu, frontendu a umělé inteligenci.",
    "Každý z nás má dál svůj vlastní web a svoje vlastní projekty. Studio je místo, kde děláme společnou práci: větší zakázky, na které je potřeba design i vývoj, a projekty, u kterých chcete mít jistotu, že je nedělá jeden člověk sám.",
    "S vámi mluví přímo ten, kdo na vašem projektu pracuje. Žádný obchodník mezi námi, žádné předávání zadání dál.",
  ],
  en: [
    "Lowkey Studio was founded by two developers, Denis Řezníček and Ondřej Jansa. We are equal managing directors: one leans towards websites, apps and automation, the other towards design, frontend and AI.",
    "Each of us still keeps his own website and his own projects. The studio is where we do our shared work: bigger jobs that need both design and development, and projects where you want to know it isn't resting on one person alone.",
    "You talk directly to the person working on your project. No salesperson in between, no brief passed down the line.",
  ],
};

/** How we work: principles kept from the old About texts, now in the "we" voice. */
export const principles: { cs: { title: string; text: string }[]; en: { title: string; text: string }[] } = {
  cs: [
    { title: "Cenu víte předem", text: "Pevnou cenovou nabídku dostanete dřív, než začneme pracovat. Orientační cenu si můžete spočítat sami." },
    { title: "Web je nástroj", text: "Nejde o stránku, která jen hezky vypadá. Každý projekt začínáme tím, co má pro vaši firmu dělat." },
    { title: "Žádná černá skříňka", text: "Pravidelná komunikace a průběžné ukázky. Vidíte, co se děje, a můžete do toho mluvit." },
    { title: "Rychlost a SEO", text: "Optimalizace načítání a technické SEO jsou součástí práce, ne příplatek." },
    { title: "Na telefonu i na monitoru", text: "Weby a aplikace navrhujeme tak, aby fungovaly stejně dobře na mobilu jako na velké obrazovce." },
    { title: "Všechno je vaše", text: "Po spuštění vám předáme přístupy, účty i kód. A zůstáváme k dispozici pro úpravy a péči." },
  ],
  en: [
    { title: "Price up front", text: "You get a fixed quote before any work starts, so you know the full cost from day one." },
    { title: "A website is a tool", text: "We are not after a page that only looks nice. Every project starts with what it should do for your business." },
    { title: "No black box", text: "Regular updates and previews as we go. You see what is happening and can steer it." },
    { title: "Speed and SEO", text: "Fast loading and technical SEO are part of the job, not an extra." },
    { title: "Phone and desktop", text: "We design websites and apps to work just as well on a phone as on a big screen." },
    { title: "You own it all", text: "At launch you get every login, account and all the code. We stay around for changes and care." },
  ],
};
