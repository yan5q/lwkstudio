/**
 * Head tags for the English pages (/en/...), read by the server and the sitemap like the
 * Czech routeMeta in pages.ts. Prices come from pricing.en.ts.
 */
import type { RouteMeta } from "./pages";
import { enPricing, usd } from "./pricing.en";

export function enRouteMeta(siteUrl: string): RouteMeta[] {
  const provider = { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Lowkey Studio", url: siteUrl };
  return [
    {
      path: "/en",
      h1: "We design and build websites and apps for small businesses",
      title: "Lowkey Studio | Websites and Apps for Small Businesses",
      description: `A two-person studio in Prague that designs and builds websites, apps and automations for small businesses. Fixed price up front, websites from ${usd(enPricing.website)}.`,
      ogImage: "/og/home.png",
      jsonLd: [
        {
          "@type": "ProfessionalService",
          name: "Lowkey Studio, web design and development",
          description: "Custom websites, web apps and mobile apps for small businesses.",
          provider,
          url: `${siteUrl}/en`,
          areaServed: [{ "@type": "Country", name: "United States" }, { "@type": "Country", name: "Czech Republic" }],
          availableLanguage: ["English", "Czech"],
          priceRange: `${usd(enPricing.website)}+`,
        },
      ],
    },
    {
      path: "/en/services",
      h1: "What we can build for you",
      title: "Services and Pricing | Lowkey Studio",
      description: `Websites from ${usd(enPricing.website)}, online stores from ${usd(enPricing.onlineStore)}, mobile apps from ${usd(enPricing.mobileApp)}. A fixed quote before any work starts.`,
      ogImage: "/og/services.png",
      jsonLd: [
        {
          "@type": "Service",
          name: "Website development",
          provider,
          url: `${siteUrl}/en/services`,
          offers: { "@type": "Offer", priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: enPricing.website, priceCurrency: "USD" } },
        },
        {
          "@type": "Service",
          name: "Mobile app development",
          provider,
          url: `${siteUrl}/en/services`,
          offers: { "@type": "Offer", priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: enPricing.mobileApp, priceCurrency: "USD" } },
        },
      ],
    },
    {
      path: "/en/projects",
      h1: "Websites and apps we've built",
      title: "Work | Lowkey Studio",
      description: "Websites, apps and automations we've built for small businesses: a real estate agent's site, time tracking for a brewery, courier shift scheduling.",
      ogImage: "/og/home.png",
    },
    {
      path: "/en/about",
      h1: "Two people, one studio",
      title: "Denis Řezníček and Ondřej Jansa | Lowkey Studio",
      description: "Lowkey Studio was founded by Denis Řezníček and Ondřej Jansa, two developers in Prague. We build websites, apps and automations for small businesses.",
      ogImage: "/og/home.png",
    },
    {
      path: "/en/contact",
      h1: "Let's build something together",
      title: "Contact | Lowkey Studio",
      description: "Talk directly to Denis Řezníček and Ondřej Jansa. Book a 15-minute call, see a ballpark price or send a short brief. We reply within 24 hours.",
      ogImage: "/og/home.png",
    },
    {
      path: "/en/blog",
      h1: "Notes from the workshop",
      title: "Blog | Lowkey Studio",
      description: "Notes from the Lowkey Studio workshop: what we've learned building websites, apps and automations for small businesses.",
      ogImage: "/og/home.png",
      jsonLd: [{ "@type": "Blog", name: "Lowkey Studio blog", url: `${siteUrl}/en/blog`, inLanguage: "en", publisher: provider }],
    },
  ];
}
