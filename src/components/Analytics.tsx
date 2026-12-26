/** Cookie choice and visit measuring. Lives inside the router; the logic is in lib/analytics. */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "@/lib/i18n";
import { analyticsOn, isPrivatePath, onOpenCookieSettings, readConsent, saveConsent, syncAnalytics, track, type Consent } from "@/lib/analytics";

const copy = {
  cs: {
    title: "Cookies",
    text: "S vaším souhlasem měříme návštěvnost a to, jestli nám funguje reklama. Bez něj web funguje stejně.",
    more: "Více o cookies",
    accept: "Povolit",
    reject: "Odmítnout",
    settings: "Nastavit",
    save: "Uložit výběr",
    analytics: "Návštěvnost (Google Analytics)",
    ads: "Měření reklamy (Google Ads)",
  },
  en: {
    title: "Cookies",
    text: "With your consent we measure visits and whether our ads work. The site works the same without it.",
    more: "More about cookies (in Czech)",
    accept: "Allow",
    reject: "Decline",
    settings: "Settings",
    save: "Save choice",
    analytics: "Visits (Google Analytics)",
    ads: "Ad measurement (Google Ads)",
  },
};

export function Analytics() {
  const { pathname, search } = useLocation();
  const t = copy[useLang()];
  const [open, setOpen] = useState(() => analyticsOn && !readConsent());
  const [details, setDetails] = useState(false);
  const [choice, setChoice] = useState<Consent>({ analytics: false, ads: false });
  const box = useRef<HTMLElement>(null);

  useEffect(() => syncAnalytics(pathname), [pathname]);

  useEffect(() => {
    const show = () => {
      setChoice(readConsent() ?? { analytics: false, ads: false });
      setDetails(true);
      setOpen(true);
      requestAnimationFrame(() => box.current?.focus());
    };
    // the static legal pages link here as /?cookies
    if (new URLSearchParams(window.location.search).has("cookies")) requestAnimationFrame(show);
    return onOpenCookieSettings(show);
  }, [search]);

  // calls and e-mails started from the site; forms report themselves
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("contact_click", { method: "phone" });
      else if (href.startsWith("mailto:")) track("contact_click", { method: "email" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // no bar in the admin, the client zone, or over the clickable demo sites
  if (!open || isPrivatePath(pathname) || /^\/ukazky\/./.test(pathname)) return null;

  const decide = (c: Consent) => {
    saveConsent(c);
    setOpen(false);
    setDetails(false);
  };

  return (
    <section ref={box} tabIndex={-1} aria-label={t.title} className="cookie-bar no-ring">
      <p className="text-[15px] leading-snug">
        {t.text}{" "}
        <a href="/zasady-pouzivani-cookies.html" hrefLang="cs" className="cookie-link">{t.more}</a>
      </p>
      {details && (
        <div className="mt-3 grid">
          <label className="cookie-check">
            <input
              type="checkbox"
              checked={choice.analytics}
              onChange={(e) => setChoice({ analytics: e.target.checked, ads: e.target.checked && choice.ads })}
            />
            {t.analytics}
          </label>
          <label className="cookie-check">
            <input
              type="checkbox"
              checked={choice.ads}
              onChange={(e) => setChoice({ analytics: e.target.checked || choice.analytics, ads: e.target.checked })}
            />
            {t.ads}
          </label>
        </div>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" className="cookie-btn" onClick={() => decide({ analytics: false, ads: false })}>{t.reject}</button>
        <button type="button" className="cookie-btn" onClick={() => decide({ analytics: true, ads: true })}>{t.accept}</button>
      </div>
      <button type="button" className="cookie-link mt-1 min-h-11 text-[15px]" onClick={() => (details ? decide(choice) : setDetails(true))}>
        {details ? t.save : t.settings}
      </button>
    </section>
  );
}
