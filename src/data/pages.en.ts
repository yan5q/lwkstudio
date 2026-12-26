/**
 * Head tags for the English pages (/en/...), read by the server and the sitemap like the
 * Czech routeMeta in pages.ts. Prices come from pricing.en.ts.
 */
import type { RouteMeta } from "./pages";
import { enPricing, usd } from "./pricing.en";

export function enRouteMeta(siteUrl: string): RouteMeta[] {
  const provider = {
    "@type": "Organization",
    name: "Lowkey Studio",
    url: `${siteUrl}/en`,
    founder: [
      { "@type": "Person", name: "Denis Řezníček", url: "https://reznicek.xyz" },
      { "@type": "Person", name: "Ondřej Jansa", url: "https://jansa.dev" },
    ],
  };
  return [
    {
      path: "/en",
      h1: "We design and build websites and apps for small businesses",
      title: "Lowkey Studio | Websites and Apps for Small Businesses",
      description: `Custom websites, web apps and mobile apps for small businesses, built with React and TypeScript. Fixed price up front, websites from ${usd(enPricing.website)}.`,
      ogImage: "/og/en.jpg",
      changefreq: "weekly",
      priority: 1,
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
      description: `Websites from ${usd(enPricing.website)}, mobile apps from ${usd(enPricing.mobileApp)} and custom internal tools. Fixed quote before any work starts, prices in US dollars.`,
      ogImage: "/og/en-services.jpg",
      changefreq: "monthly",
      priority: 0.9,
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
      description: "Finished websites and apps: a real estate agent's site with its own admin, time tracking for a brewery, courier shift scheduling with an iOS app, and more.",
      ogImage: "/og/en-projects.jpg",
      changefreq: "weekly",
      priority: 0.9,
    },
    {
      path: "/en/about",
      h1: "Two people, one studio",
      title: "Studio | Lowkey Studio",
      description: "Lowkey Studio is run by Denis Řezníček and Ondřej Jansa in Prague. We design and build websites and apps for small businesses, and you talk directly to the people doing the work.",
      ogImage: "/og/en-about.jpg",
      changefreq: "monthly",
      priority: 0.7,
    },
    {
      path: "/en/contact",
      h1: "Let's build something together",
      title: "Contact | Lowkey Studio",
      description: "Tell us about your project and get a ballpark price within 24 hours.",
      ogImage: "/og/en-contact.jpg",
      changefreq: "monthly",
      priority: 0.7,
    },
  ];
}
