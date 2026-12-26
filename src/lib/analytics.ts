/**
 * Google Analytics 4, loaded only after the visitor agrees (nothing goes to Google before that).
 * The choice is kept for a year in the first-party cookie "cookie_consent" as "a1m0":
 * a = analytics, m = measuring ads.
 */
const GA_ID = "G-CNZN4GF2EH"; // public, every visitor's browser sees it
const COOKIE = "cookie_consent";
const YEAR = 60 * 60 * 24 * 365;

export interface Consent {
  analytics: boolean;
  ads: boolean;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * The admin and the client zone (its sign-in link carries a token) are never measured.
 * Neither is /dekujeme when somebody just opens it: only a sent form counts there.
 */
export const isPrivatePath = (path: string) => /^\/(admin|klient|dekujeme)(\/|$)/.test(path);

/** Only the live site is measured, so local development does not count as visits. */
export const analyticsOn = /^(www\.)?lwkstudio\.com$/.test(window.location.hostname);

/** The page the visit started on: it carries the ad click id, which the address loses on the next page. */
const landing = isPrivatePath(window.location.pathname) ? null : window.location.href;

let started = false;

export function readConsent(): Consent | null {
  const m = document.cookie.match(/(?:^|; )cookie_consent=a([01])m([01])/);
  return m ? { analytics: m[1] === "1", ads: m[2] === "1" } : null;
}

// Google's tag reads the `arguments` object itself; a plain array in dataLayer is ignored.
const gtag: (...args: unknown[]) => void = function () {
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

const setDisabled = (off: boolean) => {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = off;
};

const signals = (c: Consent) => {
  const ads = c.analytics && c.ads ? "granted" : "denied";
  return { analytics_storage: c.analytics ? "granted" : "denied", ad_storage: ads, ad_user_data: ads, ad_personalization: "denied" };
};

function removeGoogleCookies() {
  for (const part of document.cookie.split("; ")) {
    const name = part.split("=")[0];
    if (!/^_(ga|gcl|gac)/.test(name)) continue;
    for (const domain of ["", "; domain=lwkstudio.com", "; domain=.lwkstudio.com"]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}

/** Start, pause or update measuring for this page. Call on every page change and after a new choice. */
export function syncAnalytics(path: string) {
  if (!analyticsOn) return;
  const consent = readConsent();
  const allowed = !!consent?.analytics && !isPrivatePath(path);
  setDisabled(!allowed);
  if (!consent) return;
  if (started) {
    gtag("consent", "update", signals(consent));
    return;
  }
  if (!allowed) return;

  started = true;
  gtag("consent", "default", signals(consent));
  gtag("js", new Date());
  gtag("config", GA_ID, { send_page_view: false });
  // The first page by hand; the next ones Google counts itself from the browser history.
  if (landing) gtag("event", "page_view", { page_location: landing });
  if (landing !== window.location.href) gtag("event", "page_view");
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

export function saveConsent(c: Consent) {
  document.cookie = `${COOKIE}=a${+c.analytics}m${+(c.analytics && c.ads)}; path=/; max-age=${YEAR}; samesite=lax; secure`;
  syncAnalytics(window.location.pathname);
  if (!c.analytics) removeGoogleCookies();
}

/** Send an event; does nothing without consent. Never pass names, e-mails or phone numbers. */
export function track(name: string, params: Record<string, string> = {}) {
  if (started && readConsent()?.analytics && !isPrivatePath(window.location.pathname)) gtag("event", name, params);
}

/**
 * A form that really reached us: the conversion for Google Ads. The ad wizard only takes a page
 * address, so the same moment is also reported as a view of /dekujeme.
 */
export function trackLead(form: "kontakt" | "poptavka" | "rezervace" | "pece-o-web") {
  track("generate_lead", { form });
  track("page_view", { page_location: `${window.location.origin}/dekujeme`, page_title: "Děkujeme za zprávu" });
}

const OPEN = "cookie-settings";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN));
export function onOpenCookieSettings(fn: () => void) {
  window.addEventListener(OPEN, fn);
  return () => window.removeEventListener(OPEN, fn);
}
