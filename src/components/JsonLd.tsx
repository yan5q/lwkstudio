import { useEffect } from "react";
import { company, people } from "@/data/site";

/** Site-wide schema.org: the studio as an Organization (two founders), and the WebSite. */
export function JsonLd() {
  useEffect(() => {
    const founders = people.map((p) => ({
      "@type": "Person",
      name: p.name,
      jobTitle: p.role.en,
      url: p.site.href,
      email: p.email,
      sameAs: [p.site.href, ...p.socials.map((s) => s.href)],
    }));
    const orgId = `${company.url}/#organization`;
    const schemas = [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": orgId,
        name: company.name,
        alternateName: "lwk studio",
        url: company.url,
        logo: `${company.url}/brand/lwk-monogram.svg`,
        description:
          "Studio v Praze, které navrhuje a programuje weby, webové a mobilní aplikace a automatizace pro malé firmy.",
        email: company.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: company.city.cs,
          addressCountry: "CZ",
        },
        areaServed: { "@type": "Country", name: "Czech Republic" },
        founder: founders,
        sameAs: people.map((p) => p.site.href),
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: company.name,
        url: company.url,
        inLanguage: ["cs", "en"],
        publisher: { "@id": orgId },
      },
    ];

    document.querySelectorAll('script[type="application/ld+json"][data-site]').forEach((s) => s.remove());
    schemas.forEach((schema) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.site = "";
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    return () => {
      document.querySelectorAll('script[type="application/ld+json"][data-site]').forEach((s) => s.remove());
    };
  }, []);

  return null;
}
