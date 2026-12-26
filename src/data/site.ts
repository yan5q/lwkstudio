/**
 * One place for company facts, people and contacts.
 * PLACEHOLDER values are marked: replace them when the real ones exist.
 */

export const company = {
  name: "Lowkey Studio",
  short: "lowkey",
  domain: "lwkstudio.com",
  url: "https://lwkstudio.com",
  city: { cs: "Praha", en: "Prague" },
  country: { cs: "Česká republika", en: "Czech Republic" },
  /** PLACEHOLDER: company email, replace once the mailbox exists. */
  email: "studio@lwkstudio.com",
  emailIsPlaceholder: true,
  /** Who runs the studio on paper: Denis's trade licence. */
  operator: "Denis Řezníček",
  ico: "29606144",
  /** Not registered for VAT, so prices are final. Change this once that is no longer true. */
  vat: { cs: "neplátce DPH", en: "not registered for VAT" },
} as const;

export interface Person {
  id: "denis" | "ondrej";
  name: string;
  role: { cs: string; en: string };
  /** What they lead inside the studio, one short line. */
  focus: { cs: string; en: string };
  email: string;
  phone?: string;
  phoneHref?: string;
  site: { label: string; href: string };
  socials: { label: string; href: string }[];
  /** Brand accent used for this person's avatar tile (manual 05.3). */
  accent: "tomato" | "pool" | "cobalt" | "butter" | "apricot" | "bubblegum";
  /** Portrait in public/, 4:5 (800 × 1000 px). Without it the studio light stands in. */
  photo?: string;
}

/** The two founders. */
export const people: Person[] = [
  {
    id: "denis",
    name: "Denis Řezníček",
    role: { cs: "Zakladatel, vývojář", en: "Founder, developer" },
    focus: {
      cs: "Weby, webové aplikace, automatizace a backend.",
      en: "Websites, web apps, automation and backend.",
    },
    email: "denis@reznicek.xyz",
    phone: "+420 776 523 655",
    phoneHref: "tel:+420776523655",
    site: { label: "reznicek.xyz", href: "https://reznicek.xyz" },
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab" },
      { label: "GitHub", href: "https://github.com/rezdenSSPS" },
    ],
    accent: "tomato",
  },
  {
    id: "ondrej",
    name: "Ondřej Jansa",
    role: { cs: "Zakladatel, designér a vývojář", en: "Founder, designer and developer" },
    focus: {
      cs: "UI/UX design, frontend a nástroje s umělou inteligencí.",
      en: "UI/UX design, frontend and AI tooling.",
    },
    email: "me@jansa.dev",
    site: { label: "jansa.dev", href: "https://jansa.dev" },
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/ond%C5%99ej-jansa-3716032b5/" },
      { label: "Instagram", href: "https://www.instagram.com/yan5q_/" },
    ],
    accent: "cobalt",
  },
];

/** The address to show and link: the studio's own once its mailbox exists, Denis's until then. */
export const contactEmail: string = company.emailIsPlaceholder ? people[0].email : company.email;

export const personById = (id: Person["id"]) => people.find((p) => p.id === id)!;

/**
 * Service colours from the manual (02.2): each service owns one accent.
 * Web = Tomato, Brand = Apricot, Content = Bubblegum, Care = Butter,
 * Automations = Pool, Apps = Cobalt.
 */
export const serviceAccent = {
  web: "tomato",
  brand: "apricot",
  content: "bubblegum",
  care: "butter",
  automation: "pool",
  apps: "cobalt",
} as const;
export type Accent = (typeof serviceAccent)[keyof typeof serviceAccent];
