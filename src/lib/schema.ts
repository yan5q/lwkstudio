import { company, people } from '@/data/site';

export interface OrganizationSchema {
  name: string;
  url: string;
  logo: string;
  description: string;
  email: string;
  telephone?: string;
  address?: {
    locality: string;
    country: string;
  };
  sameAs?: string[];
}

export interface PersonSchema {
  name: string;
  url: string;
  image?: string;
  jobTitle: string;
  description: string;
  email: string;
  telephone?: string;
  address?: {
    locality: string;
    country: string;
  };
  sameAs?: string[];
}

export interface WebSiteSchema {
  name: string;
  url: string;
  description: string;
  author: string;
}

export interface ServiceSchema {
  name: string;
  description: string;
  provider: string;
  url: string;
}

export interface ProjectSchema {
  name: string;
  description: string;
  image?: string;
  url?: string;
  author: string;
}

export const SITE_URL = company.url;

const denis = people.find((p) => p.id === 'denis')!;

/** Lowkey Studio, run by two equal managing directors. Email is read from site.ts (placeholder until the mailbox exists). */
export const organizationData: OrganizationSchema & { founder: object[]; alternateName: string } = {
  name: company.name,
  alternateName: 'lwk studio',
  url: SITE_URL,
  logo: `${SITE_URL}/brand/lwk-studio-lockup-a.svg`,
  description: 'Navrhujeme a programujeme weby, webové a mobilní aplikace a automatizace pro malé firmy. Praha.',
  email: company.email,
  telephone: denis.phoneHref?.replace('tel:', ''),
  address: {
    locality: company.city.cs,
    country: 'CZ',
  },
  sameAs: people.map((p) => p.site.href),
  founder: people.map((p) => ({
    '@type': 'Person',
    name: p.name,
    jobTitle: p.role.en,
    url: p.site.href,
    email: p.email,
    sameAs: p.socials.map((s) => s.href),
  })),
};

/** Denis as a person (no portrait: the brand uses monograms, not photos). */
export const personData: PersonSchema & { worksFor: object } = {
  name: denis.name,
  url: denis.site.href,
  jobTitle: denis.role.en,
  description: denis.focus.cs,
  email: denis.email,
  telephone: denis.phoneHref?.replace('tel:', ''),
  address: {
    locality: company.city.cs,
    country: 'CZ',
  },
  sameAs: denis.socials.map((s) => s.href),
  worksFor: { '@type': 'Organization', name: company.name, url: SITE_URL },
};

export const websiteData: WebSiteSchema = {
  name: company.name,
  url: SITE_URL,
  description: 'Weby, webové a mobilní aplikace a automatizace pro malé firmy. Cenu víte předem.',
  author: company.name,
};

export function createProjectSchema(project: ProjectSchema) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: project.name,
    description: project.description,
    image: project.image,
    url: project.url,
    author: {
      '@type': 'Person',
      name: project.author,
    },
    applicationCategory: 'WebApplication',
  };
}

export function createServiceSchema(service: ServiceSchema) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    provider: {
      '@type': 'Organization',
      name: service.provider,
    },
    url: service.url,
  };
}
