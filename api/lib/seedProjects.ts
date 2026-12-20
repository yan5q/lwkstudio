import type { CaseStudyContent, Owner, ProjectEn } from '../../src/lib/contract'

// The initial portfolio (plain data, also read by scripts/seed.ts on Node). Denis Řezníček's
// projects keep the ids they had on reznicek.xyz, with their case studies; Ondřej Jansa's four
// projects use his screenshots from jansa.dev. Screenshots ship as static files in public/work/. Plain facts only: no invented numbers or quotes.

export interface SeedProject {
  id?: string
  slug: string
  title: string
  category: string
  description: string
  websiteUrl: string | null
  imageUrl: string | null
  /** More screenshots after the main one, in order. */
  gallery?: string[]
  technologies: string[]
  featured: boolean
  order: number
  owner: Owner
  client: string
  field: string
  year: string
  role: string
  summary: string
  caseStudy: CaseStudyContent | null
  en: ProjectEn | null
}

export const seedProjects: SeedProject[] = [
  {
    "id": "289e1ea6-6b5b-4f31-84cb-1dbbee1cfd0b",
    "slug": "hodinovy-manzel",
    "title": "Hodinový manžel - Kutilské služby",
    "category": "Web",
    "description": "Prezentační web pro poskytovatele kutilských služeb v Ústeckém kraji. Komplexní nabídka služeb včetně zednických prací, rekonstrukcí bytů, pokládky podlah, údržby zahrad a malířských prací. Web obsahuje katalog služeb, ceník, sekci hodnocení klientů a kontaktní formulář s emailovou integrací.",
    "websiteUrl": null,
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "shadcn-ui",
      "Tailwind CSS",
      "Express",
      "Resend"
    ],
    "featured": true,
    "order": 1,
    "owner": "denis",
    "client": "Hodinový manžel, Ústecký kraj",
    "field": "Řemeslné služby",
    "year": "2026",
    "role": "Návrh, vývoj a nasazení",
    "summary": "Web, ze kterého zákazník na mobilu za minutu pozná, co hodinový manžel udělá, kolik to bude stát a jak se mu ozvat.",
    "caseStudy": {
      "problem": [
        "Hodinový manžel bere devět druhů práce, od zednických a malířských prací přes podlahy a úklid až po elektro a instalatérské opravy, a jezdí po celém Ústeckém kraji.",
        "Zákazník, který hledá řemeslníka, chce rychle vědět tři věci: jestli to udělá, kolik to stojí a jestli přijede až k němu. Web na to musel odpovědět hned na první obrazovce a dovést ho k poptávce."
      ],
      "built": [
        {
          "title": "Přehled služeb",
          "text": "Devět služeb s krátkým popisem a fotkou, aby zákazník poznal svou zakázku bez čtení dlouhých textů."
        },
        {
          "title": "Ceník bez hvězdiček",
          "text": "Hodinová sazba, jasné účtování po půlhodinách, minimální cena výjezdu 450 Kč a příplatek za víkendy a svátky. Žádné „cena dohodou“."
        },
        {
          "title": "Spádová oblast",
          "text": "Ústí nad Labem, Teplice, Most, Děčín, Chomutov a Litoměřice přímo na webu, takže se neozývají lidé z druhého konce republiky."
        },
        {
          "title": "Poptávka rovnou do e-mailu",
          "text": "Kontaktní formulář posílá poptávku řemeslníkovi do schránky přes Resend, bez dalšího systému, který by musel spravovat."
        }
      ],
      "how": "Jednostránkový web v Reactu a TypeScriptu postavený na Vite a Tailwind CSS s komponentami shadcn/ui. Odesílání formuláře obsluhuje malá serverová funkce, která poptávku předá přes Resend.",
      "results": [
        {
          "value": "9",
          "label": "služeb na jedné stránce, každá s vlastním popisem"
        },
        {
          "value": "6",
          "label": "měst ve spádové oblasti uvedených přímo na webu"
        },
        {
          "value": "450 Kč",
          "label": "minimální výjezd napsaný dopředu, ne až do telefonu"
        }
      ]
    },
    "en": {
      "title": "Hodinový manžel - Handyman services",
      "category": "Website",
      "description": "Website for a handyman serving the Ústí region in the Czech Republic: nine services, a clear price list, the service area and a contact form that lands in his inbox.",
      "summary": "A website where a customer on their phone can tell within a minute what the handyman does, what it costs and how to reach him.",
      "field": "Home services",
      "role": "Design, development and launch",
      "caseStudy": {
        "problem": [
          "The handyman takes nine kinds of work, from masonry and painting to flooring, cleaning, electrical and plumbing repairs, and travels across the whole Ústí region.",
          "Someone looking for a tradesperson wants three answers fast: can he do it, what does it cost, and will he come to me. The site had to answer all three on the first screen and lead straight to a quote request."
        ],
        "built": [
          {
            "title": "Services at a glance",
            "text": "Nine services, each with a short description and a photo, so customers recognize their job without reading long copy."
          },
          {
            "title": "A price list with no fine print",
            "text": "Hourly rate, billing in half hours, a minimum call-out fee of 450 CZK (about $20) and a weekend surcharge. No \"price on request\"."
          },
          {
            "title": "Service area",
            "text": "The six towns he covers are listed right on the site, so he doesn't get calls from the other end of the country."
          },
          {
            "title": "Requests straight to his inbox",
            "text": "The contact form emails each request through Resend, with no extra system for him to manage."
          }
        ],
        "how": "A one-page site in React and TypeScript, built with Vite and Tailwind CSS and shadcn/ui components. A small server function handles the form and passes the request on through Resend.",
        "results": [
          {
            "value": "9",
            "label": "services on one page, each with its own description"
          },
          {
            "value": "6",
            "label": "towns in the service area, listed on the site"
          },
          {
            "value": "450 CZK",
            "label": "minimum call-out fee stated up front, not on the phone"
          }
        ]
      }
    },
    "imageUrl": "/work/hodinovy-manzel-1.jpg"
  },
  {
    "id": "0b4b8852-9af1-4d1f-8650-1a57e5ee2bc4",
    "slug": "vojta-tuturil",
    "title": "Vojta Tuturil - Realitní makléř",
    "category": "Web",
    "description": "Profesionální web pro realitního makléře v Praze a Středočeském kraji. Dynamická databáze nemovitostí s PostgreSQL, detailní stránky nabídek včetně fotogalerií. Integrace Google recenzí, blog, kontaktní formuláře a admin rozhraní pro správu nabídek.",
    "websiteUrl": "https://vojtech-tuturil.cz",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Prisma",
      "PostgreSQL",
      "Hono",
      "Cloudinary",
      "Nodemailer"
    ],
    "featured": true,
    "order": 2,
    "owner": "denis",
    "client": "Vojtěch Tuturil, realitní makléř",
    "field": "Reality, Praha a Středočeský kraj",
    "year": "2026",
    "role": "Návrh, vývoj, nasazení a správa",
    "summary": "Osobní web makléře, na kterém si nabídku nemovitostí spravuje sám a kde ho doporučují jeho skuteční klienti z Google.",
    "caseStudy": {
      "problem": [
        "Makléř prodává hlavně sám sebe. Prodávající si vybírá člověka, kterému svěří nejdražší věc, kterou má, a rozhoduje se podle toho, jak působí a co o něm říkají ostatní.",
        "Zároveň se jeho nabídka mění každý týden. Web proto nesměl být hotová vizitka, kterou pak musí upravovat programátor. Nabídky, fotky i stav prodeje si musí měnit sám."
      ],
      "built": [
        {
          "title": "Nabídka nemovitostí",
          "text": "Databáze nemovitostí s výpisem, detailem každé nabídky a fotogalerií. Prodané a rezervované nabídky se dají označit, aniž by zmizely."
        },
        {
          "title": "Administrace pro makléře",
          "text": "Přidání a úprava nabídky, nahrání fotek, volba hlavní fotky a změna stavu. Všechno bez zásahu programátora."
        },
        {
          "title": "Recenze z Google",
          "text": "Hodnocení se synchronizují z Google přes Places API, takže na webu jsou skutečné recenze a nedají se podvrhnout."
        },
        {
          "title": "Blog a sdílení",
          "text": "Články s vlastním náhledovým obrázkem pro Facebook a další sítě, aby sdílený odkaz vypadal jako reklama, ne jako holý odkaz."
        },
        {
          "title": "Odhad zdarma",
          "text": "Hlavní výzva webu vede na formulář pro nezávazný odhad ceny, který je pro makléře nejčastějším začátkem spolupráce."
        },
        {
          "title": "Právní náležitosti",
          "text": "Obchodní podmínky s mimosoudním řešením sporů (ČOI), zásady ochrany osobních údajů včetně AML a souhlas s cookies."
        }
      ],
      "how": "Frontend v Reactu a TypeScriptu na Vite, API v Honu, data v PostgreSQL přes Prisma. Fotky jsou na Cloudinary, e-maily odchází přes Nodemailer. Veřejná data API drží pět minut v mezipaměti, takže web zůstává rychlý i při víc návštěvách.",
      "results": [
        {
          "value": "0",
          "label": "programátorů potřeba, když přibude nová nemovitost"
        },
        {
          "value": "Google",
          "label": "recenze tahané přímo z jeho profilu, ne opsané"
        }
      ],
      "quote": {
        "text": "Spolupráce s Denisem byla skvělá, vše se mnou řešil obratem, i když jsem ho zahltil úkoly a požadavky. Konečná práce odpovídala přesně mým představám a byl jsem maximálně spokojený, mohu jen doporučit.",
        "name": "Vojta Tuturil",
        "role": "Realitní makléř, Praha"
      }
    },
    "en": {
      "title": "Vojta Tuturil - Real estate agent",
      "category": "Website + admin",
      "description": "Personal site for a Prague real estate agent: listings he manages himself, photo galleries, a blog and real Google reviews pulled from his profile.",
      "summary": "A real estate agent's site where he manages his own listings and where his actual clients recommend him, straight from Google.",
      "field": "Real estate, Prague",
      "role": "Design, development, launch and upkeep",
      "caseStudy": {
        "problem": [
          "An agent mostly sells himself. A seller is choosing the person they trust with the most expensive thing they own, and decides by how he comes across and what others say about him.",
          "His listings also change every week. So the site couldn't be a finished brochure that needs a developer for every update. He had to be able to change listings, photos and sale status on his own."
        ],
        "built": [
          {
            "title": "Property listings",
            "text": "A listings database with an overview, a page for each property and a photo gallery. Sold and reserved listings can be marked without disappearing."
          },
          {
            "title": "Admin for the agent",
            "text": "Add and edit listings, upload photos, pick the cover photo and change the status. No developer needed."
          },
          {
            "title": "Google reviews",
            "text": "Ratings sync from Google through the Places API, so the reviews on the site are real and can't be faked."
          },
          {
            "title": "Blog and sharing",
            "text": "Articles with their own preview images for Facebook and other networks, so a shared link looks like an ad, not a bare URL."
          },
          {
            "title": "Free valuation",
            "text": "The site's main call to action leads to a free valuation form, the most common way a seller starts working with an agent."
          },
          {
            "title": "Legal pages",
            "text": "Terms with out-of-court dispute resolution, a privacy policy including anti-money-laundering rules, and cookie consent."
          }
        ],
        "how": "React and TypeScript on Vite, an API in Hono, data in PostgreSQL through Prisma. Photos live on Cloudinary and email goes out through Nodemailer. Public API data is cached for five minutes, so the site stays fast under load.",
        "results": [
          {
            "value": "0",
            "label": "developers needed when a new property comes in"
          },
          {
            "value": "Google",
            "label": "reviews pulled straight from his profile, not copied"
          }
        ],
        "quote": {
          "text": "Working with Denis was great. He handled everything right away, even when I swamped him with tasks and requests. The final result was exactly what I had in mind and I was completely satisfied. I can only recommend him.",
          "name": "Vojta Tuturil",
          "role": "Real estate agent, Prague (translated from Czech)"
        }
      }
    },
    "imageUrl": "/work/vojta-tuturil-1.jpg"
  },
  {
    "id": "7d8d87a9-e12f-4d84-b516-96b42b8489d2",
    "slug": "autickadily",
    "title": "Autíčkadíly - Prodej autodílů",
    "category": "Web",
    "description": "Moderní web pro prodejce náhradních autodílů. Poptávkový formulář pro zákazníky, přehled produktů včetně brzdových kotoučů, motorových olejů, vstřikovačů a filtrů. Emailová notifikace přes Resend, rate limiting pomocí Upstash Redis.",
    "websiteUrl": "https://www.dilyzahubicku.cz/",
    "technologies": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn-ui",
      "Resend",
      "Upstash Redis"
    ],
    "featured": false,
    "order": 3,
    "owner": "denis",
    "client": "AutoDílyZaHubičku",
    "field": "Prodej autodílů",
    "year": "2025",
    "role": "Návrh, vývoj a nasazení",
    "summary": "Poptávkový web pro prodejce autodílů, který od zákazníka napoprvé dostane všechno, co potřebuje, aby našel správný díl.",
    "caseStudy": {
      "problem": [
        "Prodejce nemá kamennou prodejnu ani e-shop se skladem. Díly shání na zakázku a jeho výhodou je cena a osobní přístup.",
        "Aby díl sehnal napoprvé, potřebuje přesně vědět, o jaké auto jde. Když zákazník napíše jen „brzdy na Octavii“, začíná dlouhé dopisování a zákazník mezitím koupí jinde."
      ],
      "built": [
        {
          "title": "Poptávka podle VIN",
          "text": "Formulář chce VIN kód. Kdo ho nezná, klikne na „Neznám VIN“ a vyplní značku, model, rok, palivo, výkon a objem motoru."
        },
        {
          "title": "Fotka dílu z mobilu",
          "text": "Zákazník může díl rovnou vyfotit nebo nahrát několik fotek. Prodejce pak vidí, co přesně hledá."
        },
        {
          "title": "Poptávka s přílohami do e-mailu",
          "text": "Celá poptávka i s fotkami přijde prodejci jako přehledný e-mail přes Resend."
        },
        {
          "title": "Ochrana proti spamu",
          "text": "Z jedné adresy jdou odeslat nejvýš tři poptávky za pět minut, hlídané přes Upstash Redis."
        }
      ],
      "how": "Next.js s TypeScriptem, Tailwind CSS a shadcn/ui. Formulář zpracovává serverová route v Next.js, přílohy posílá přes Resend. Web má vlastní sitemap a robots pro vyhledávače.",
      "results": [
        {
          "value": "1 formulář",
          "label": "místo dopisování: VIN, nebo šest údajů o autě, a fotky"
        },
        {
          "value": "3 za 5 min",
          "label": "limit poptávek z jedné adresy proti spamu"
        }
      ]
    },
    "en": {
      "title": "AutoDílyZaHubičku - Car parts",
      "category": "Website",
      "description": "Quote-request site for a car parts dealer: customers enter their VIN or car details and attach photos, so the right part is found the first time.",
      "summary": "A quote-request site for a car parts dealer that gets everything he needs from the customer on the first try.",
      "field": "Car parts sales",
      "role": "Design, development and launch",
      "caseStudy": {
        "problem": [
          "The dealer has no store and no online shop with stock. He sources parts to order, and his edge is price and personal service.",
          "To find the right part the first time he needs to know exactly which car it's for. When a customer just writes \"brakes for an Octavia\", a long back-and-forth begins and the customer buys elsewhere in the meantime."
        ],
        "built": [
          {
            "title": "Requests by VIN",
            "text": "The form asks for the VIN. If customers don't know it, they click \"I don't know my VIN\" and enter make, model, year, fuel, power and engine size instead."
          },
          {
            "title": "Part photos from a phone",
            "text": "Customers can snap the part or upload several photos, so the dealer sees exactly what they need."
          },
          {
            "title": "Requests with attachments by email",
            "text": "The whole request, photos included, arrives as a tidy email through Resend."
          },
          {
            "title": "Spam protection",
            "text": "At most three requests per five minutes from one address, enforced with Upstash Redis."
          }
        ],
        "how": "Next.js with TypeScript, Tailwind CSS and shadcn/ui. A Next.js server route handles the form and sends attachments through Resend. The site has its own sitemap and robots rules for search engines.",
        "results": [
          {
            "value": "1 form",
            "label": "instead of a long email thread: VIN or six car details, plus photos"
          },
          {
            "value": "3 per 5 min",
            "label": "request limit per address against spam"
          }
        ]
      }
    },
    "imageUrl": "/work/autickadily-1.jpg"
  },
  {
    "id": "77a15b94-d860-429c-8f5e-2b61220c9ced",
    "slug": "sichtovnice",
    "title": "Šichtovnice - Správa směn kurýrů",
    "category": "Webová aplikace",
    "description": "Kompletní webová aplikace pro správu směn doručovacích kurýrů. Admin panel s přehledem obsazenosti, správou řidičů, logem změn a fakturačním modulem. Kurýrská verze zobrazuje pouze vlastní směny a dostupnost. Autentizace pomocí JWT, real-time aktualizace dat.",
    "websiteUrl": null,
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Express",
      "PostgreSQL",
      "JWT",
      "ExcelJS"
    ],
    "featured": true,
    "order": 4,
    "owner": "denis",
    "client": "Jídlo pod nos",
    "field": "Rozvoz jídla",
    "year": "2026",
    "role": "Návrh, vývoj webu i iOS aplikace, provoz",
    "summary": "Rozpis směn pro kurýry rozvozu jídla: webová aplikace pro vedení a iOS aplikace, ve které si kurýr bere směny sám.",
    "caseStudy": {
      "problem": [
        "Rozvoz jídla stojí na kurýrech, kteří se střídají v ranních, odpoledních a celodenních směnách. Vedení potřebuje vidět, jestli je každý den obsazený, a na konci měsíce mít podklady k vyúčtování.",
        "Kurýr naopak potřebuje jednoduše vidět své směny, volná místa a dostat připomínku, aby nezapomněl."
      ],
      "built": [
        {
          "title": "Přehled obsazenosti",
          "text": "Admin vidí celý měsíc: kdo kdy jede, kde chybí lidi a co se změnilo, včetně logu změn."
        },
        {
          "title": "Správa kurýrů a vyúčtování",
          "text": "Správa řidičů a fakturační modul s exportem do Excelu pro výplaty."
        },
        {
          "title": "Kurýrská verze",
          "text": "Každý kurýr vidí jen své směny a dostupnost. Na volné místo se zapíše jedním klepnutím."
        },
        {
          "title": "iOS aplikace Směnovník",
          "text": "Nativní aplikace ve SwiftUI s kalendářem směn, volnými místy a formulářem na účtenky s fotkou z fotoaparátu."
        },
        {
          "title": "Připomínky",
          "text": "Večer před směnou v 18:00 přijde kurýrovi notifikace, jakou směnu má a kdy začíná."
        },
        {
          "title": "Živé změny",
          "text": "Když kolega směnu vezme nebo pustí, kalendář se ostatním obnoví sám přes Server-Sent Events."
        }
      ],
      "how": "Webová aplikace v Reactu a TypeScriptu, backend v Expressu nad PostgreSQL, přihlášení přes JWT a exporty přes ExcelJS. iOS aplikace je napsaná ve Swiftu a mluví se stejným API, takže web i telefon ukazují tatáž data.",
      "results": [
        {
          "value": "2",
          "label": "aplikace, web a iOS, nad jedním API a jednou databází"
        },
        {
          "value": "18:00",
          "label": "připomínka den předem, aby směna nezůstala prázdná"
        }
      ]
    },
    "en": {
      "title": "Šichtovnice - Courier shift planning",
      "category": "Web app + iOS app",
      "description": "Shift scheduling for a food delivery service: a web app for managers with coverage, change log and payroll export, and an iOS app where couriers pick up shifts themselves.",
      "summary": "Shift scheduling for food delivery couriers: a web app for managers and an iOS app where couriers claim shifts on their own.",
      "field": "Food delivery",
      "role": "Design and development of the web and iOS apps, operations",
      "caseStudy": {
        "problem": [
          "Food delivery runs on couriers rotating through morning, afternoon and all-day shifts. Managers need to see whether every day is covered and have the numbers for payroll at the end of the month.",
          "Couriers just need to see their shifts and open slots easily, and get a reminder so they don't forget."
        ],
        "built": [
          {
            "title": "Coverage overview",
            "text": "Managers see the whole month: who rides when, where people are missing and what changed, with a full change log."
          },
          {
            "title": "Courier management and payroll",
            "text": "Driver management and a billing module with Excel export for payouts."
          },
          {
            "title": "Courier view",
            "text": "Each courier sees only their own shifts and availability, and claims an open slot with one tap."
          },
          {
            "title": "Směnovník iOS app",
            "text": "A native SwiftUI app with a shift calendar, open slots and a receipt form with a photo from the camera."
          },
          {
            "title": "Reminders",
            "text": "At 6 pm the evening before, couriers get a notification with their shift and start time."
          },
          {
            "title": "Live updates",
            "text": "When a colleague takes or drops a shift, everyone's calendar refreshes on its own through Server-Sent Events."
          }
        ],
        "how": "A React and TypeScript web app with an Express backend on PostgreSQL, JWT sign-in and Excel exports through ExcelJS. The iOS app is written in Swift and talks to the same API, so the web and the phone always show the same data.",
        "results": [
          {
            "value": "2",
            "label": "apps, web and iOS, on one API and one database"
          },
          {
            "value": "6 pm",
            "label": "reminder the day before, so no shift goes empty"
          }
        ]
      }
    },
    "imageUrl": "/work/sichtovnice-1.jpg"
  },
  {
    "id": "6498635e-b6d8-4d8f-84e3-52bdd94593ef",
    "slug": "sladek",
    "title": "Sládek - Prokopský pivovar",
    "category": "Webová aplikace",
    "description": "Aplikace pro správu docházky zaměstnanců Prokopského pivovaru. Evidence směn, manuální úpravy docházky, export dat a přehled odpracovaných hodin. Sdílené přihlášení pro pivovar s JWT autentizací. Nasazeno na Railway.",
    "websiteUrl": null,
    "technologies": [
      "React",
      "TypeScript",
      "Express",
      "PostgreSQL",
      "JWT",
      "Railway"
    ],
    "featured": false,
    "order": 5,
    "owner": "denis",
    "client": "Prokopský pivovar",
    "field": "Pivovar a gastro",
    "year": "",
    "role": "Návrh, vývoj a nasazení",
    "summary": "Jednoduchá evidence docházky, ze které má pivovar na konci měsíce hotové odpracované hodiny.",
    "caseStudy": {
      "problem": [
        "Pivovar potřeboval evidovat směny zaměstnanců a mít na konci měsíce přehled odpracovaných hodin, bez sčítání z papírů.",
        "Aplikaci používá víc lidí na jednom místě, takže musela být jednoduchá na přihlášení i na ovládání."
      ],
      "built": [
        {
          "title": "Evidence směn",
          "text": "Zápis příchodů a odchodů zaměstnanců po směnách."
        },
        {
          "title": "Ruční úpravy",
          "text": "Zapomenutý odchod nebo chybu jde opravit ručně, aby data odpovídala skutečnosti."
        },
        {
          "title": "Přehled hodin a export",
          "text": "Odpracované hodiny za období a export dat jako podklad pro mzdy."
        },
        {
          "title": "Sdílené přihlášení",
          "text": "Jeden přístup pro pivovar, zabezpečený přes JWT."
        }
      ],
      "how": "React a TypeScript, backend v Expressu nad PostgreSQL, přihlášení přes JWT. Aplikace běží na Railway.",
      "results": [
        {
          "value": "1 místo",
          "label": "pro docházku i podklady k mzdám"
        }
      ]
    },
    "en": {
      "title": "Sládek - Prokopský brewery",
      "category": "Web app",
      "description": "Time and attendance app for a Czech craft brewery: shift tracking, manual corrections, hours per period and data export for payroll.",
      "summary": "Simple time tracking that gives the brewery finished hours worked at the end of every month.",
      "field": "Brewery and hospitality",
      "role": "Design, development and launch",
      "caseStudy": {
        "problem": [
          "The brewery needed to record staff shifts and see hours worked at the end of the month, without adding up paper sheets.",
          "Several people use the app at one location, so signing in and using it had to be simple."
        ],
        "built": [
          {
            "title": "Shift tracking",
            "text": "Clock-in and clock-out records for every shift."
          },
          {
            "title": "Manual corrections",
            "text": "A forgotten clock-out or a mistake can be fixed by hand, so the data matches reality."
          },
          {
            "title": "Hours and export",
            "text": "Hours worked per period and a data export for payroll."
          },
          {
            "title": "Shared sign-in",
            "text": "One login for the brewery, secured with JWT."
          }
        ],
        "how": "React and TypeScript, an Express backend on PostgreSQL, JWT sign-in. The app runs on Railway.",
        "results": [
          {
            "value": "1 place",
            "label": "for attendance and payroll data"
          }
        ]
      }
    },
    "imageUrl": "/work/sladek-1.jpg",
    "gallery": ["/work/sladek-2.jpg", "/work/sladek-3.jpg"]
  },
  {
    "id": "f5d4d610-145e-45cb-97e9-655baebce895",
    "slug": "auto-bazar",
    "title": "Auto-Bazar & Aukce",
    "category": "Web",
    "description": "Prototyp webového portálu pro prodej a dražbu automobilů. Pět propojených stránek včetně domovské stránky, výpisu inzerátů, detailu dražby, formuláře pro přidání inzerátu a kontaktu. Responzivní design s moderním UI.",
    "websiteUrl": null,
    "technologies": [
      "HTML",
      "Tailwind CSS",
      "JavaScript"
    ],
    "featured": false,
    "order": 6,
    "owner": "denis",
    "client": "Návrh portálu",
    "field": "Prodej a dražby aut",
    "year": "2026",
    "role": "Návrh a převedení do kódu",
    "summary": "Klikací prototyp portálu, kde se auta prodávají i draží, aby se dal vyzkoušet dřív, než se staví celý systém.",
    "caseStudy": {
      "problem": [
        "Portál s inzeráty a dražbami je velký projekt: účty, platby, databáze, přihazování. Než se do něj investuje, je dobré vidět a proklikat, jak bude fungovat."
      ],
      "built": [
        {
          "title": "Domovská stránka",
          "text": "Vstup do portálu s výběrem mezi prodejem a dražbami."
        },
        {
          "title": "Výpis inzerátů",
          "text": "Přehled aut na prodej s filtrem a kartami vozů."
        },
        {
          "title": "Detail dražby",
          "text": "Ukázková dražba Škody Octavia s aktuální nejvyšší nabídkou a tlačítkem pro příhoz."
        },
        {
          "title": "Přidání inzerátu a kontakt",
          "text": "Formuláře, na kterých jde vyzkoušet, co bude prodávající vyplňovat."
        }
      ],
      "how": "Návrh vznikl v Google Stitch a převedl jsem ho do pěti propojených stránek v HTML a Tailwind CSS. Prototyp běží na Railway.",
      "results": [
        {
          "value": "5",
          "label": "propojených stránek k proklikání"
        }
      ],
      "note": "Je to vizuální prototyp: formuláře zatím nikam neukládají a chybí backend, přihlášení i platby."
    },
    "en": {
      "title": "Auto-Bazar & Auctions",
      "category": "Prototype",
      "description": "Clickable prototype of a portal for selling and auctioning cars: five linked pages to try out before building the full system.",
      "summary": "A clickable prototype of a portal where cars are sold and auctioned, to try before building the whole system.",
      "field": "Car sales and auctions",
      "role": "Design and front-end build",
      "caseStudy": {
        "problem": [
          "A portal with listings and auctions is a big project: accounts, payments, a database, bidding. Before investing in it, it pays to see and click through how it will work."
        ],
        "built": [
          {
            "title": "Home page",
            "text": "The way into the portal, with a choice between buying and auctions."
          },
          {
            "title": "Listings",
            "text": "Cars for sale with filters and vehicle cards."
          },
          {
            "title": "Auction page",
            "text": "A sample auction of a Škoda Octavia with the current high bid and a bid button."
          },
          {
            "title": "New listing and contact",
            "text": "Forms that show what a seller will fill in."
          }
        ],
        "how": "The design started in Google Stitch and I turned it into five linked pages in HTML and Tailwind CSS. The prototype runs on Railway.",
        "results": [
          {
            "value": "5",
            "label": "linked pages to click through"
          }
        ],
        "note": "This is a visual prototype: the forms don't save anything yet, and there is no backend, sign-in or payments."
      }
    },
    "imageUrl": "/work/auto-bazar-1.jpg",
    "gallery": ["/work/auto-bazar-2.jpg"]
  },
  {
    "id": "08a84bc9-bc0c-4830-8f09-660e16488e2a",
    "slug": "fotbalovy-prediktor",
    "title": "Fotbalový prediktor zápasů",
    "category": "Datová aplikace",
    "description": "Pokročilý systém pro predikci fotbalových zápasů. Kombinuje statistický model Dixon-Coles (bivariate Poisson) s Elo ratingem a kontextovými faktory (taktika, forma, psychologie, absence). Produkuje pravděpodobnosti 1X2, očekávané góly, nejpravděpodobnější skóre a value bety. Web dashboard přes FastAPI.",
    "websiteUrl": null,
    "technologies": [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "NumPy",
      "Pandas",
      "SciPy",
      "PostgreSQL"
    ],
    "featured": false,
    "order": 7,
    "owner": "denis",
    "client": "Vlastní projekt",
    "field": "Data a statistika",
    "year": "2026",
    "role": "Model, backend i dashboard",
    "summary": "Statistický model, který pro každý zápas spočítá pravděpodobnosti výsledků, nejpravděpodobnější skóre a porovná je s kurzy.",
    "caseStudy": {
      "problem": [
        "Chtěl jsem zjistit, kolik se dá z výsledků a kontextu zápasu vyčíst poctivou statistikou, a mít nástroj, který své odhady umí zpětně ověřit na historii."
      ],
      "built": [
        {
          "title": "Elo rating",
          "text": "Síla týmů, která se po každém zápase přepočítá."
        },
        {
          "title": "Model gólů",
          "text": "Dixon-Coles Poisson s útlumem starších zápasů odhaduje očekávané góly obou týmů."
        },
        {
          "title": "Kontext zápasu",
          "text": "Forma, absence, taktický matchup a psychologie posouvají odhad a vypisují se jako důvody i rizika."
        },
        {
          "title": "Value bety",
          "text": "Pravděpodobnosti se porovnají s kurzy a model ukáže, kde trh podle něj chybuje."
        },
        {
          "title": "Zpětné ověření",
          "text": "Walk-forward backtest a Monte Carlo simulace jako kontrola, že model nepřehání."
        },
        {
          "title": "Dashboard a API",
          "text": "Výsledky přes FastAPI s jednoduchým webovým dashboardem a dokumentací API."
        }
      ],
      "how": "Python, FastAPI a SQLAlchemy nad PostgreSQL, výpočty v NumPy, Pandas a SciPy. Pro každý zápas vrací pravděpodobnosti 1X2, očekávané góly, nejpravděpodobnější skóre a 80% interval gólů.",
      "results": [
        {
          "value": "1X2",
          "label": "pravděpodobnosti, skóre, důvody i rizika pro každý zápas"
        },
        {
          "value": "Backtest",
          "label": "každá verze modelu se ověřuje na zápasech, které neviděl"
        }
      ],
      "note": "Model zatím běží na syntetických datech. Napojení na skutečné výsledky z Football-Data.co.uk je připravené."
    },
    "en": {
      "title": "Football match predictor",
      "category": "Python / Data science",
      "description": "Statistical model that gives each match its outcome probabilities, expected goals and most likely score, and compares them with betting odds.",
      "summary": "A statistical model that works out outcome probabilities and the most likely score for every match, and compares them with the odds.",
      "field": "Data and statistics",
      "role": "Model, backend and dashboard",
      "caseStudy": {
        "problem": [
          "I wanted to find out how much honest statistics can read from results and match context, and to have a tool that checks its own predictions against history."
        ],
        "built": [
          {
            "title": "Elo rating",
            "text": "Team strength, recalculated after every match."
          },
          {
            "title": "Goals model",
            "text": "A Dixon-Coles Poisson model with decay for older matches estimates both teams' expected goals."
          },
          {
            "title": "Match context",
            "text": "Form, absences, tactical matchup and psychology adjust the estimate and are listed as reasons and risks."
          },
          {
            "title": "Value bets",
            "text": "Probabilities are compared with the odds, and the model shows where it thinks the market is wrong."
          },
          {
            "title": "Backtesting",
            "text": "Walk-forward backtests and Monte Carlo simulation check that the model doesn't overreach."
          },
          {
            "title": "Dashboard and API",
            "text": "Results through FastAPI, with a simple web dashboard and API docs."
          }
        ],
        "how": "Python, FastAPI and SQLAlchemy on PostgreSQL, with the math in NumPy, Pandas and SciPy. For every match it returns 1X2 probabilities, expected goals, the most likely score and an 80% goals interval.",
        "results": [
          {
            "value": "1X2",
            "label": "probabilities, score, reasons and risks for every match"
          },
          {
            "value": "Backtest",
            "label": "every model version is tested on matches it hasn't seen"
          }
        ],
        "note": "The model runs on synthetic data for now. The connection to real results from Football-Data.co.uk is ready."
      }
    },
    "imageUrl": "/work/fotbalovy-prediktor-1.jpg"
  },
  {
    "id": "4fde384f-1045-4c74-aeb6-606a8631d88c",
    "slug": "jpn-faktury",
    "title": "JPN Faktury - Automatizace fakturace",
    "category": "Automatizace",
    "description": "Python automatizační skripty pro generování a odesílání faktur restauračním partnerům. Hromadné zpracování faktur z Excel dat, automatické odesílání emailem a evidence v CSV logu. Zpracovává desítky restaurací měsíčně.",
    "websiteUrl": null,
    "technologies": [
      "Python",
      "Excel",
      "Email automation",
      "CSV"
    ],
    "featured": false,
    "order": 8,
    "owner": "denis",
    "client": "Jídlo pod nos",
    "field": "Rozvoz jídla, fakturace partnerům",
    "year": "2026",
    "role": "Automatizace a provoz",
    "summary": "Skripty, které z měsíčního vyúčtování udělají faktury pro desítky restaurací a samy je rozešlou.",
    "caseStudy": {
      "problem": [
        "Rozvozová služba každý měsíc vyplácí restauracím tržby a fakturuje jim provizi. Každá restaurace má ve smlouvě jinou sazbu, jinou provizi z plateb kartou a jiný fakturační cyklus.",
        "Při desítkách podniků ve třech městech je ruční fakturace pomalá a každá přepsaná částka je chyba, kterou pak někdo musí vysvětlovat."
      ],
      "built": [
        {
          "title": "Výpočet z Excelu",
          "text": "Skript načte vyúčtování a pro každou restauraci spočítá výplatu a provizi podle jejích smluvních podmínek."
        },
        {
          "title": "Faktura a vyúčtování",
          "text": "Pro každý podnik vznikne PDF faktura a přehled v Excelu, s průběžným číslováním."
        },
        {
          "title": "Rozeslání e-mailem",
          "text": "Faktury odejdou restauracím automaticky, se skrytou kopií do účetní schránky."
        },
        {
          "title": "Historie a upomínky",
          "text": "Každá faktura se zapíše do historie. K neuhrazeným se dají poslat upomínky, nejdřív v režimu nanečisto."
        }
      ],
      "how": "Python nad daty z Excelu: výpočty, generování PDF, odesílání e-mailů a záznam do CSV. Zkušební režim vypíše, co by se poslalo, než se cokoli doopravdy odešle.",
      "results": [
        {
          "value": "760+",
          "label": "faktur vystavených a odeslaných od července do prosince 2026"
        },
        {
          "value": "84",
          "label": "restaurací a podniků v evidenci"
        },
        {
          "value": "3",
          "label": "města: Benešov, Mělník a Vlašim"
        }
      ]
    },
    "en": {
      "title": "JPN Invoicing - Billing automation",
      "category": "Automation",
      "description": "Python scripts that turn a food delivery service's monthly settlement into invoices for dozens of restaurants and email them out automatically.",
      "summary": "Scripts that turn the monthly settlement into invoices for dozens of restaurants and send them out on their own.",
      "field": "Food delivery, partner billing",
      "role": "Automation and operations",
      "caseStudy": {
        "problem": [
          "Every month the delivery service pays restaurants their sales and invoices them a commission. Each restaurant has its own contract rate, card payment fee and billing cycle.",
          "With dozens of venues in three towns, invoicing by hand is slow, and every retyped amount is a mistake someone has to explain later."
        ],
        "built": [
          {
            "title": "Calculation from Excel",
            "text": "The script reads the settlement and works out each restaurant's payout and commission under its own contract terms."
          },
          {
            "title": "Invoice and statement",
            "text": "Each venue gets a PDF invoice and an Excel statement, numbered in sequence."
          },
          {
            "title": "Sent by email",
            "text": "Invoices go out to restaurants automatically, with a blind copy to the accounting inbox."
          },
          {
            "title": "History and reminders",
            "text": "Every invoice is logged. Unpaid ones can get reminders, with a dry run first."
          }
        ],
        "how": "Python on Excel data: calculations, PDF generation, email sending and a CSV log. A test mode prints what would be sent before anything actually goes out.",
        "results": [
          {
            "value": "760+",
            "label": "invoices issued and sent from July to December 2026"
          },
          {
            "value": "84",
            "label": "restaurants and venues on file"
          },
          {
            "value": "3",
            "label": "towns: Benešov, Mělník and Vlašim"
          }
        ]
      }
    },
    "imageUrl": "/work/jpn-faktury-1.jpg"
  },
  {
    "slug": "totosoft",
    "title": "TOTOSOFT",
    "category": "Web",
    "description": "Web a uživatelské rozhraní pro firmu, která se věnuje chytrým řešením. Návrh i vývoj od začátku do konce.",
    "websiteUrl": "https://totosoft.zer0.cz",
    "imageUrl": "/work/totosoft-1.jpg",
    "technologies": [],
    "client": "TOTOSOFT",
    "field": "Chytrá řešení",
    "year": "",
    "role": "UI/UX design, kompletní vývoj",
    "summary": "Web a rozhraní pro firmu s chytrými řešeními, navržené a postavené od prvního návrhu po spuštění.",
    "caseStudy": {
      "problem": [
        "TOTOSOFT potřeboval web, který srozumitelně představí jeho chytrá řešení a bude mít vlastní, jednotnou podobu."
      ],
      "built": [
        {
          "title": "Návrh rozhraní",
          "text": "Uživatelské rozhraní a vzhled webu, navržené na míru firmě."
        },
        {
          "title": "Vývoj webu",
          "text": "Celý web od kostry po nasazení, postavený podle vlastního návrhu."
        }
      ],
      "how": "Návrh i vývoj dělal jeden člověk, takže to, co vzniklo v návrhu, odpovídá tomu, co běží na webu.",
      "results": []
    },
    "en": {
      "title": "TOTOSOFT",
      "category": "Website",
      "description": "Website and UI for a company working on smart solutions, designed and built end to end.",
      "summary": "Website and interface for a smart-solutions company, designed and built from the first sketch to launch.",
      "field": "Smart solutions",
      "role": "UI/UX design, full development",
      "caseStudy": {
        "problem": [
          "TOTOSOFT needed a website that explains its smart solutions clearly and has a consistent look of its own."
        ],
        "built": [
          {
            "title": "Interface design",
            "text": "The user interface and look of the site, designed for the company."
          },
          {
            "title": "Development",
            "text": "The whole site from the first build to launch, built from that design."
          }
        ],
        "how": "Design and development were done by the same person, so what was designed is what runs on the site.",
        "results": []
      }
    },
    "featured": false,
    "order": 9,
    "owner": "ondrej"
  },
  {
    "slug": "sole-di-vino",
    "title": "SOLE DI VINO",
    "category": "Web",
    "description": "Web vinotéky Sole di Vino s mottem „Ochutnejte slunce v každém doušku“. Frontend i backend, ve spolupráci s dalším designérem.",
    "websiteUrl": "https://soledivino.cz",
    "imageUrl": "/work/sole-di-vino-1.jpg",
    "technologies": [],
    "client": "Sole di Vino",
    "field": "Vinotéka",
    "year": "",
    "role": "Frontend a backend vývoj",
    "summary": "Web vinotéky postavený od frontendu po backend podle návrhu, na kterém se podílel další designér.",
    "caseStudy": {
      "problem": [
        "Vinotéka Sole di Vino chtěla web, který přenese atmosféru jejích vín („Ochutnejte slunce v každém doušku“) a bude fungovat i technicky."
      ],
      "built": [
        {
          "title": "Frontend",
          "text": "Převedení grafického návrhu do funkčního webu."
        },
        {
          "title": "Backend",
          "text": "Serverová část webu, na které obsah stojí."
        }
      ],
      "how": "Grafický návrh vznikal ve spolupráci s dalším designérem, vývoj frontendu i backendu dělal Ondřej.",
      "results": []
    },
    "en": {
      "title": "SOLE DI VINO",
      "category": "Website",
      "description": "Website for the Sole di Vino wine shop (\"Taste the sun in every sip\"), front to back development in collaboration with another designer.",
      "summary": "A wine shop website built front to back from a design made together with another designer.",
      "field": "Wine shop",
      "role": "Frontend & backend development",
      "caseStudy": {
        "problem": [
          "The Sole di Vino wine shop wanted a website that carries the mood of its wines (\"Taste the sun in every sip\") and works well technically."
        ],
        "built": [
          {
            "title": "Frontend",
            "text": "Turning the visual design into a working website."
          },
          {
            "title": "Backend",
            "text": "The server side the content runs on."
          }
        ],
        "how": "The visual design was made in collaboration with another designer; Ondřej developed both the frontend and the backend.",
        "results": []
      }
    },
    "featured": false,
    "order": 10,
    "owner": "ondrej"
  },
  {
    "slug": "thinkhome",
    "title": "THINKHOME",
    "category": "Web",
    "description": "Web a identita pro ThinkHome („Kompletní IT pod jednou střechou“). Od prvních návrhů rozhraní až po hotový web.",
    "websiteUrl": "https://thinkhome.org",
    "imageUrl": "/work/thinkhome-1.jpg",
    "technologies": [],
    "client": "ThinkHome",
    "field": "IT služby",
    "year": "",
    "role": "Rané UI/UX návrhy, kompletní vývoj",
    "summary": "Web a identita pro ThinkHome, od prvních skic rozhraní po hotový web.",
    "caseStudy": {
      "problem": [
        "ThinkHome nabízí „kompletní IT pod jednou střechou“ a potřeboval web a identitu, které to řeknou jasně."
      ],
      "built": [
        {
          "title": "Rané návrhy",
          "text": "První návrhy rozhraní, na kterých se ladila podoba webu."
        },
        {
          "title": "Identita",
          "text": "Vizuální podoba, ze které web vychází."
        },
        {
          "title": "Vývoj",
          "text": "Hotový web postavený od začátku do konce."
        }
      ],
      "how": "Projekt prošel od raných UI/UX návrhů přes identitu až k hotovému webu v jedněch rukou.",
      "results": []
    },
    "en": {
      "title": "THINKHOME",
      "category": "Website",
      "description": "Website and identity for ThinkHome (\"Complete IT under one roof\"), from early UI/UX drafts to the finished build.",
      "summary": "Website and identity for ThinkHome, from the first interface sketches to the finished site.",
      "field": "IT services",
      "role": "Early UI/UX design, full development",
      "caseStudy": {
        "problem": [
          "ThinkHome offers \"complete IT under one roof\" and needed a website and identity that say so clearly."
        ],
        "built": [
          {
            "title": "Early drafts",
            "text": "The first interface drafts used to settle the look of the site."
          },
          {
            "title": "Identity",
            "text": "The visual identity the site is built on."
          },
          {
            "title": "Development",
            "text": "The finished website, built end to end."
          }
        ],
        "how": "The project went from early UI/UX drafts through the identity to the finished site in the same hands.",
        "results": []
      }
    },
    "featured": false,
    "order": 11,
    "owner": "ondrej"
  },
  {
    "slug": "lex-defensio-initiative",
    "title": "LEX DEFENSIO INITIATIVE",
    "category": "Web",
    "description": "Web studentské iniciativy, která se věnuje hybridnímu válčení, vzdělávání veřejnosti a občanským technologiím.",
    "websiteUrl": "https://ldi.zer0.cz",
    "imageUrl": "/work/lex-defensio-initiative-1.jpg",
    "technologies": [],
    "client": "Lex Defensio Initiative",
    "field": "Vzdělávání a občanská společnost",
    "year": "",
    "role": "UI/UX design, frontend vývoj",
    "summary": "Web studentské iniciativy o hybridním válčení, vzdělávání veřejnosti a občanských technologiích.",
    "caseStudy": {
      "problem": [
        "Studentská iniciativa Lex Defensio potřebovala web, na kterém srozumitelně vysvětlí, čemu se věnuje: hybridnímu válčení, vzdělávání veřejnosti a občanským technologiím."
      ],
      "built": [
        {
          "title": "Návrh rozhraní",
          "text": "UI/UX návrh webu iniciativy."
        },
        {
          "title": "Frontend",
          "text": "Vývoj webu podle tohoto návrhu."
        }
      ],
      "how": "Ondřej navrhl rozhraní a postavil frontend webu.",
      "results": []
    },
    "en": {
      "title": "LEX DEFENSIO INITIATIVE",
      "category": "Website",
      "description": "Website for a student initiative on hybrid warfare, public education and civic tech.",
      "summary": "Website for a student initiative on hybrid warfare, public education and civic tech.",
      "field": "Education and civil society",
      "role": "UI/UX design, frontend development",
      "caseStudy": {
        "problem": [
          "The Lex Defensio student initiative needed a website that explains clearly what it works on: hybrid warfare, public education and civic tech."
        ],
        "built": [
          {
            "title": "Interface design",
            "text": "UI/UX design of the initiative's website."
          },
          {
            "title": "Frontend",
            "text": "Development of the site from that design."
          }
        ],
        "how": "Ondřej designed the interface and built the frontend.",
        "results": []
      }
    },
    "featured": false,
    "order": 12,
    "owner": "ondrej"
  }
]

