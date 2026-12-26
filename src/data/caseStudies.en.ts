/**
 * English versions of the projects and case studies, for the /en pages.
 *
 * Projects themselves live in the database (managed in the admin, in Czech); this file
 * holds the English title, category and description for each one, and an English copy of
 * its case study from caseStudies.ts. Matched the same way: by the start of the Czech title.
 * Same rule as the Czech file: only facts that can be backed up. Prices stay in CZK where
 * they are a fact about a Czech client (e.g. a call-out fee), with the dollar value beside it.
 */
import { caseStudies, findCaseStudy, type CaseStudy } from "./caseStudies";
import type { Lang } from "@/lib/langPaths";

type CaseText = Omit<CaseStudy, "ids" | "titleStartsWith" | "website" | "extra" | "kind"> & {
  kind: string;
};

interface EnProject {
  titleStartsWith: string;
  title: string;
  category: string;
  description: string;
  study: CaseText;
}

const enProjects: EnProject[] = [
  {
    titleStartsWith: "Hodinový manžel",
    title: "Hodinový manžel - Handyman services",
    category: "Website",
    description:
      "Website for a handyman serving the Ústí region in the Czech Republic: nine services, a clear price list, the service area and a contact form that lands in his inbox.",
    study: {
      kind: "Client project",
      client: "Hodinový manžel (handyman), Ústí region",
      field: "Home services",
      year: "2026",
      role: "Design, development and launch",
      summary:
        "A website where a customer on their phone can tell within a minute what the handyman does, what it costs and how to reach him.",
      problem: [
        "The handyman takes nine kinds of work, from masonry and painting to flooring, cleaning, electrical and plumbing repairs, and travels across the whole Ústí region.",
        "Someone looking for a tradesperson wants three answers fast: can he do it, what does it cost, and will he come to me. The site had to answer all three on the first screen and lead straight to a quote request.",
      ],
      built: [
        { title: "Services at a glance", text: "Nine services, each with a short description and a photo, so customers recognize their job without reading long copy." },
        { title: "A price list with no fine print", text: "Hourly rate, billing in half hours, a minimum call-out fee of 450 CZK (about $20) and a weekend surcharge. No \"price on request\"." },
        { title: "Service area", text: "The six towns he covers are listed right on the site, so he doesn't get calls from the other end of the country." },
        { title: "Requests straight to his inbox", text: "The contact form emails each request through Resend, with no extra system for him to manage." },
      ],
      how: "A one-page site in React and TypeScript, built with Vite and Tailwind CSS and shadcn/ui components. A small server function handles the form and passes the request on through Resend.",
      results: [
        { value: "9", label: "services on one page, each with its own description" },
        { value: "6", label: "towns in the service area, listed on the site" },
        { value: "450 CZK", label: "minimum call-out fee stated up front, not on the phone" },
      ],
    },
  },
  {
    titleStartsWith: "Vojta Tuturil",
    title: "Vojta Tuturil - Real estate agent",
    category: "Website + admin",
    description:
      "Personal site for a Prague real estate agent: listings he manages himself, photo galleries, a blog and real Google reviews pulled from his profile.",
    study: {
      kind: "Client project",
      client: "Vojtěch Tuturil, real estate agent",
      field: "Real estate, Prague",
      year: "2026",
      role: "Design, development, launch and upkeep",
      summary:
        "A real estate agent's site where he manages his own listings and where his actual clients recommend him, straight from Google.",
      problem: [
        "An agent mostly sells himself. A seller is choosing the person they trust with the most expensive thing they own, and decides by how he comes across and what others say about him.",
        "His listings also change every week. So the site couldn't be a finished brochure that needs a developer for every update. He had to be able to change listings, photos and sale status on his own.",
      ],
      built: [
        { title: "Property listings", text: "A listings database with an overview, a page for each property and a photo gallery. Sold and reserved listings can be marked without disappearing." },
        { title: "Admin for the agent", text: "Add and edit listings, upload photos, pick the cover photo and change the status. No developer needed." },
        { title: "Google reviews", text: "Ratings sync from Google through the Places API, so the reviews on the site are real and can't be faked." },
        { title: "Blog and sharing", text: "Articles with their own preview images for Facebook and other networks, so a shared link looks like an ad, not a bare URL." },
        { title: "Free valuation", text: "The site's main call to action leads to a free valuation form, the most common way a seller starts working with an agent." },
        { title: "Legal pages", text: "Terms with out-of-court dispute resolution, a privacy policy including anti-money-laundering rules, and cookie consent." },
      ],
      how: "React and TypeScript on Vite, an API in Hono, data in PostgreSQL through Prisma. Photos live on Cloudinary and email goes out through Nodemailer. Public API data is cached for five minutes, so the site stays fast under load.",
      results: [
        { value: "0", label: "developers needed when a new property comes in" },
        { value: "Google", label: "reviews pulled straight from his profile, not copied" },
      ],
      quote: {
        text: "Working with Denis was great. He handled everything right away, even when I swamped him with tasks and requests. The final result was exactly what I had in mind and I was completely satisfied. I can only recommend him.",
        name: "Vojta Tuturil",
        role: "Real estate agent, Prague (translated from Czech)",
      },
    },
  },
  {
    titleStartsWith: "Autíčkadíly",
    title: "AutoDílyZaHubičku - Car parts",
    category: "Website",
    description:
      "Quote-request site for a car parts dealer: customers enter their VIN or car details and attach photos, so the right part is found the first time.",
    study: {
      kind: "Client project",
      client: "AutoDílyZaHubičku",
      field: "Car parts sales",
      year: "2025",
      role: "Design, development and launch",
      summary:
        "A quote-request site for a car parts dealer that gets everything he needs from the customer on the first try.",
      problem: [
        "The dealer has no store and no online shop with stock. He sources parts to order, and his edge is price and personal service.",
        "To find the right part the first time he needs to know exactly which car it's for. When a customer just writes \"brakes for an Octavia\", a long back-and-forth begins and the customer buys elsewhere in the meantime.",
      ],
      built: [
        { title: "Requests by VIN", text: "The form asks for the VIN. If customers don't know it, they click \"I don't know my VIN\" and enter make, model, year, fuel, power and engine size instead." },
        { title: "Part photos from a phone", text: "Customers can snap the part or upload several photos, so the dealer sees exactly what they need." },
        { title: "Requests with attachments by email", text: "The whole request, photos included, arrives as a tidy email through Resend." },
        { title: "Spam protection", text: "At most three requests per five minutes from one address, enforced with Upstash Redis." },
      ],
      how: "Next.js with TypeScript, Tailwind CSS and shadcn/ui. A Next.js server route handles the form and sends attachments through Resend. The site has its own sitemap and robots rules for search engines.",
      results: [
        { value: "1 form", label: "instead of a long email thread: VIN or six car details, plus photos" },
        { value: "3 per 5 min", label: "request limit per address against spam" },
      ],
    },
  },
  {
    titleStartsWith: "Šichtovnice",
    title: "Šichtovnice - Courier shift planning",
    category: "Web app + iOS app",
    description:
      "Shift scheduling for a food delivery service: a web app for managers with coverage, change log and payroll export, and an iOS app where couriers pick up shifts themselves.",
    study: {
      kind: "Client project",
      client: "Jídlo pod nos (food delivery)",
      field: "Food delivery",
      year: "2026",
      role: "Design and development of the web and iOS apps, operations",
      summary:
        "Shift scheduling for food delivery couriers: a web app for managers and an iOS app where couriers claim shifts on their own.",
      problem: [
        "Food delivery runs on couriers rotating through morning, afternoon and all-day shifts. Managers need to see whether every day is covered and have the numbers for payroll at the end of the month.",
        "Couriers just need to see their shifts and open slots easily, and get a reminder so they don't forget.",
      ],
      built: [
        { title: "Coverage overview", text: "Managers see the whole month: who rides when, where people are missing and what changed, with a full change log." },
        { title: "Courier management and payroll", text: "Driver management and a billing module with Excel export for payouts." },
        { title: "Courier view", text: "Each courier sees only their own shifts and availability, and claims an open slot with one tap." },
        { title: "Směnovník iOS app", text: "A native SwiftUI app with a shift calendar, open slots and a receipt form with a photo from the camera." },
        { title: "Reminders", text: "At 6 pm the evening before, couriers get a notification with their shift and start time." },
        { title: "Live updates", text: "When a colleague takes or drops a shift, everyone's calendar refreshes on its own through Server-Sent Events." },
      ],
      how: "A React and TypeScript web app with an Express backend on PostgreSQL, JWT sign-in and Excel exports through ExcelJS. The iOS app is written in Swift and talks to the same API, so the web and the phone always show the same data.",
      results: [
        { value: "2", label: "apps, web and iOS, on one API and one database" },
        { value: "6 pm", label: "reminder the day before, so no shift goes empty" },
      ],
    },
  },
  {
    titleStartsWith: "Sládek",
    title: "Sládek - Prokopský brewery",
    category: "Web app",
    description:
      "Time and attendance app for a Czech craft brewery: shift tracking, manual corrections, hours per period and data export for payroll.",
    study: {
      kind: "Client project",
      client: "Prokopský pivovar (brewery)",
      field: "Brewery and hospitality",
      role: "Design, development and launch",
      summary: "Simple time tracking that gives the brewery finished hours worked at the end of every month.",
      problem: [
        "The brewery needed to record staff shifts and see hours worked at the end of the month, without adding up paper sheets.",
        "Several people use the app at one location, so signing in and using it had to be simple.",
      ],
      built: [
        { title: "Shift tracking", text: "Clock-in and clock-out records for every shift." },
        { title: "Manual corrections", text: "A forgotten clock-out or a mistake can be fixed by hand, so the data matches reality." },
        { title: "Hours and export", text: "Hours worked per period and a data export for payroll." },
        { title: "Shared sign-in", text: "One login for the brewery, secured with JWT." },
      ],
      how: "React and TypeScript, an Express backend on PostgreSQL, JWT sign-in. The app runs on Railway.",
      results: [{ value: "1 place", label: "for attendance and payroll data" }],
    },
  },
  {
    titleStartsWith: "Auto-Bazar",
    title: "Auto-Bazar & Auctions",
    category: "Prototype",
    description:
      "Clickable prototype of a portal for selling and auctioning cars: five linked pages to try out before building the full system.",
    study: {
      kind: "Prototype",
      client: "Portal concept",
      field: "Car sales and auctions",
      year: "2026",
      role: "Design and front-end build",
      summary: "A clickable prototype of a portal where cars are sold and auctioned, to try before building the whole system.",
      problem: [
        "A portal with listings and auctions is a big project: accounts, payments, a database, bidding. Before investing in it, it pays to see and click through how it will work.",
      ],
      built: [
        { title: "Home page", text: "The way into the portal, with a choice between buying and auctions." },
        { title: "Listings", text: "Cars for sale with filters and vehicle cards." },
        { title: "Auction page", text: "A sample auction of a Škoda Octavia with the current high bid and a bid button." },
        { title: "New listing and contact", text: "Forms that show what a seller will fill in." },
      ],
      how: "The design started in Google Stitch and I turned it into five linked pages in HTML and Tailwind CSS. The prototype runs on Railway.",
      results: [{ value: "5", label: "linked pages to click through" }],
      note: "This is a visual prototype: the forms don't save anything yet, and there is no backend, sign-in or payments.",
    },
  },
  {
    titleStartsWith: "Fotbalový prediktor",
    title: "Football match predictor",
    category: "Python / Data science",
    description:
      "Statistical model that gives each match its outcome probabilities, expected goals and most likely score, and compares them with betting odds.",
    study: {
      kind: "Personal project",
      client: "Personal project",
      field: "Data and statistics",
      year: "2026",
      role: "Model, backend and dashboard",
      summary:
        "A statistical model that works out outcome probabilities and the most likely score for every match, and compares them with the odds.",
      problem: [
        "I wanted to find out how much honest statistics can read from results and match context, and to have a tool that checks its own predictions against history.",
      ],
      built: [
        { title: "Elo rating", text: "Team strength, recalculated after every match." },
        { title: "Goals model", text: "A Dixon-Coles Poisson model with decay for older matches estimates both teams' expected goals." },
        { title: "Match context", text: "Form, absences, tactical matchup and psychology adjust the estimate and are listed as reasons and risks." },
        { title: "Value bets", text: "Probabilities are compared with the odds, and the model shows where it thinks the market is wrong." },
        { title: "Backtesting", text: "Walk-forward backtests and Monte Carlo simulation check that the model doesn't overreach." },
        { title: "Dashboard and API", text: "Results through FastAPI, with a simple web dashboard and API docs." },
      ],
      how: "Python, FastAPI and SQLAlchemy on PostgreSQL, with the math in NumPy, Pandas and SciPy. For every match it returns 1X2 probabilities, expected goals, the most likely score and an 80% goals interval.",
      results: [
        { value: "1X2", label: "probabilities, score, reasons and risks for every match" },
        { value: "Backtest", label: "every model version is tested on matches it hasn't seen" },
      ],
      note: "The model runs on synthetic data for now. The connection to real results from Football-Data.co.uk is ready.",
    },
  },
  {
    titleStartsWith: "JPN Faktury",
    title: "JPN Invoicing - Billing automation",
    category: "Automation",
    description:
      "Python scripts that turn a food delivery service's monthly settlement into invoices for dozens of restaurants and email them out automatically.",
    study: {
      kind: "Internal tool",
      client: "Jídlo pod nos (food delivery)",
      field: "Food delivery, partner billing",
      year: "2026",
      role: "Automation and operations",
      summary: "Scripts that turn the monthly settlement into invoices for dozens of restaurants and send them out on their own.",
      problem: [
        "Every month the delivery service pays restaurants their sales and invoices them a commission. Each restaurant has its own contract rate, card payment fee and billing cycle.",
        "With dozens of venues in three towns, invoicing by hand is slow, and every retyped amount is a mistake someone has to explain later.",
      ],
      built: [
        { title: "Calculation from Excel", text: "The script reads the settlement and works out each restaurant's payout and commission under its own contract terms." },
        { title: "Invoice and statement", text: "Each venue gets a PDF invoice and an Excel statement, numbered in sequence." },
        { title: "Sent by email", text: "Invoices go out to restaurants automatically, with a blind copy to the accounting inbox." },
        { title: "History and reminders", text: "Every invoice is logged. Unpaid ones can get reminders, with a dry run first." },
      ],
      how: "Python on Excel data: calculations, PDF generation, email sending and a CSV log. A test mode prints what would be sent before anything actually goes out.",
      results: [
        { value: "760+", label: "invoices issued and sent from July to December 2026" },
        { value: "84", label: "restaurants and venues on file" },
        { value: "3", label: "towns: Benešov, Mělník and Vlašim" },
      ],
    },
  },
];

const findEn = (title: string | undefined) => {
  if (!title) return undefined;
  const t = title.toLocaleLowerCase("cs");
  return enProjects.find((p) => t.startsWith(p.titleStartsWith.toLocaleLowerCase("cs")));
};

/** A project from the API with its title, category and description in the page's language. */
export function localizeProject<P extends { title: string; category: string; description: string }>(p: P, lang: Lang): P {
  if (lang === "cs") return p;
  const en = findEn(p.title);
  return en ? { ...p, title: en.title, category: en.category, description: en.description } : p;
}

/** The case study for a project in the page's language (structure and links from the Czech one). */
export function findLocalizedCaseStudy(id: string | undefined, title: string | undefined, lang: Lang): (Omit<CaseStudy, "kind"> & { kind: string }) | undefined {
  const cs = findCaseStudy(id, title);
  if (!cs || lang === "cs") return cs;
  const en = enProjects.find((p) => p.titleStartsWith === cs.titleStartsWith);
  return en ? { ...cs, ...en.study } : cs;
}

// Every Czech case study should have an English twin; fail loudly in development if one is added without it.
if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
  const missing = caseStudies.filter((c) => !enProjects.some((p) => p.titleStartsWith === c.titleStartsWith));
  if (missing.length) console.warn("Case studies without English text:", missing.map((c) => c.titleStartsWith));
}
