import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isServerPage } from '@/lib/firstPage';
import { alternatesFor, langOfPath } from '@/lib/langPaths';

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  /** Page-specific schema.org objects (without @context) */
  jsonLd?: object[];
  /** Use the title as is, without the site name appended */
  rawTitle?: boolean;
}

const SITE_NAME = 'Lowkey Studio';
const DEFAULTS = {
  cs: {
    title: 'Lowkey Studio | Weby, aplikace a automatizace pro malé firmy',
    description: 'Studio z Prahy. Navrhujeme a programujeme weby, webové a mobilní aplikace a automatizace pro malé firmy. Dva vývojáři, cenu víte předem.',
    keywords: 'tvorba webových stránek, webové aplikace, mobilní aplikace, automatizace, webové studio, Praha',
    locale: 'cs_CZ',
  },
  en: {
    title: 'Lowkey Studio | Websites, apps and automation for small businesses',
    description: 'A Prague studio of two developers. We design and build websites, web and mobile apps and automations for small businesses, with a fixed price up front.',
    keywords: 'freelance web developer, small business website, custom web app, React developer, TypeScript, website design',
    locale: 'en_US',
  },
};
const DEFAULT_TITLE = DEFAULTS.cs.title;
const DEFAULT_OG_IMAGE = '/og/home.png';
const SITE_URL = 'https://lwkstudio.com';

export function SEO({
  title,
  description,
  keywords,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  noindex = false,
  jsonLd,
  rawTitle = false,
}: SEOProps) {
  const { pathname } = useLocation();
  const lang = langOfPath(pathname);
  useEffect(() => {
    const cleanup = () => {
      document.title = DEFAULT_TITLE;
      document.querySelectorAll('script[type="application/ld+json"][data-page]').forEach((el) => el.remove());
    };
    // the server already wrote this page's head tags and structured data
    if (isServerPage(pathname)) return cleanup;

    const d = DEFAULTS[lang];
    const desc = description ?? d.description;
    const kw = keywords ?? d.keywords;
    const fullTitle = title ? (rawTitle ? title : `${title} | ${SITE_NAME}`) : d.title;
    const canonicalUrl = canonical || `${SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
    const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`;

    document.title = fullTitle;

    const updateMeta = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (isProperty) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    updateMeta('description', desc);
    updateMeta('keywords', kw);
    updateMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow');
    
    updateMeta('og:title', fullTitle, true);
    updateMeta('og:description', desc, true);
    updateMeta('og:image', fullOgImage, true);
    updateMeta('og:url', canonicalUrl, true);
    updateMeta('og:type', ogType, true);
    updateMeta('og:locale', d.locale, true);
    
    updateMeta('twitter:title', fullTitle);
    updateMeta('twitter:description', desc);
    updateMeta('twitter:image', fullOgImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // hreflang pairs for pages that exist in both languages
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
    alternatesFor(pathname).forEach(({ hreflang, path }) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      link.href = `${SITE_URL}${path}`;
      document.head.appendChild(link);
    });

    // Page structured data: replaces whatever the server rendered for this page
    document.querySelectorAll('script[type="application/ld+json"][data-page]').forEach((el) => el.remove());
    (jsonLd ?? []).forEach((obj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.page = '';
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...obj });
      document.head.appendChild(script);
    });

    return cleanup;
  }, [title, description, keywords, canonical, ogImage, ogType, noindex, jsonLd, rawTitle, lang, pathname]);

  return null;
}
