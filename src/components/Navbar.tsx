/**
 * Navigation (brand manual 04.6–04.9).
 * Desktop: logo and link grid sit in the page container (--page-max wide, --gutter sides), so
 * they line up with the body's edges. A progressive blur sits behind the bar. The logo is
 * its own fixed layer with mix-blend-mode: difference (a shared wrapper would isolate it).
 * Phones: a dock at the bottom within thumb reach, same links, same order.
 * Max five links; the Tomato cell / arrow tile is the one contact action.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Mail, Menu, Moon, Sun, X } from "lucide-react";
import { lp, switchPath, useLang } from "@/lib/i18n";
import { useTheme } from "./themeContext";
import { Logo } from "./Logo";
import { Tile, iconProps, kit, type KitIcon } from "./brand";
import type { Accent } from "@/data/site";

interface NavItem {
  name: string;
  href: string;
  tile?: { accent: Accent; icon: KitIcon };
}

const copy: Record<"cs" | "en", {
  links: NavItem[];
  more: NavItem[];
  contact: string;
  nav: string;
  home: string;
  menu: string;
  close: string;
  theme: [string, string];
}> = {
  cs: {
    links: [
      { name: "Služby", href: "/services", tile: { accent: "tomato", icon: "code" } },
      { name: "Projekty", href: "/projects", tile: { accent: "apricot", icon: "sparkle" } },
      { name: "Ukázky", href: "/ukazky", tile: { accent: "cobalt", icon: "cursor" } },
      { name: "Obory", href: "/obory", tile: { accent: "pool", icon: "globe" } },
      { name: "Studio", href: "/about", tile: { accent: "butter", icon: "asterisk" } },
    ],
    more: [
      { name: "Blog", href: "/blog" },
      { name: "Kalkulačka ceny", href: "/poptavka" },
      { name: "Rezervace hovoru", href: "/rezervace" },
      { name: "Klientská zóna", href: "/klient" },
    ],
    contact: "Kontakt",
    nav: "Hlavní navigace",
    home: "Lowkey Studio, domovská stránka",
    menu: "Menu",
    close: "Zavřít menu",
    theme: ["Přepnout na tmavé téma", "Přepnout na světlé téma"],
  },
  en: {
    links: [
      { name: "Services", href: "/en/services", tile: { accent: "tomato", icon: "code" } },
      { name: "Work", href: "/en/projects", tile: { accent: "apricot", icon: "sparkle" } },
      { name: "Studio", href: "/en/about", tile: { accent: "butter", icon: "asterisk" } },
    ],
    more: [{ name: "Česky", href: "/" }],
    contact: "Contact",
    nav: "Main navigation",
    home: "Lowkey Studio, home page",
    menu: "Menu",
    close: "Close menu",
    theme: ["Switch to dark theme", "Switch to light theme"],
  },
};

function ThemeCell({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const t = copy[useLang()];
  const dark = theme === "dark";
  return (
    <button type="button" onClick={toggleTheme} className={`nav-cell nav-cell-square ${className}`} aria-label={dark ? t.theme[1] : t.theme[0]}>
      {dark ? <Sun size={16} {...iconProps} aria-hidden="true" /> : <Moon size={16} {...iconProps} aria-hidden="true" />}
    </button>
  );
}

function LangCell({ className = "" }: { className?: string }) {
  const lang = useLang();
  const { pathname } = useLocation();
  const other = lang === "cs" ? "en" : "cs";
  return (
    <Link
      to={switchPath(pathname, other)}
      hrefLang={other}
      lang={other}
      className={`nav-cell nav-cell-square font-mono !text-xs ${className}`}
      aria-label={other === "en" ? "English version" : "Česká verze"}
    >
      {other.toUpperCase()}
    </Link>
  );
}

/** One row of the fixed top bar, laid out exactly like the page container. */
const barRow = "pointer-events-none fixed inset-x-0 top-(--nav-top) z-50 mx-auto flex h-11 w-full max-w-(--page-max) items-center px-(--gutter)";

export function Navbar() {
  const lang = useLang();
  const t = copy[lang];
  const { pathname } = useLocation();
  const [sheet, setSheet] = useState(false);
  const contactHref = lp("/contact", lang);

  // close the phone sheet on navigation (adjust state during render, no effect)
  const [sheetPath, setSheetPath] = useState(pathname);
  if (sheetPath !== pathname) {
    setSheetPath(pathname);
    setSheet(false);
  }
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const isCurrent = (href: string) => (href === "/" || href === "/en" ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
      {/* Progressive blur under the top bar */}
      <div className="nav-blur" aria-hidden="true"><i /><i /><i /><i /><i /></div>

      {/* Logo: its own fixed layer so it blends against whatever is under it */}
      <div className={`${barRow} mix-blend-difference`}>
        <Link to={lp("/", lang)} aria-label={t.home} className="pointer-events-auto inline-flex min-h-11 items-center text-paper">
          <Logo variant="wordmark" height={30} title="" />
        </Link>
      </div>

      {/* Desktop: the link grid, right edge on the container's right edge */}
      <nav aria-label={t.nav} className={`${barRow} hidden justify-end lg:flex`}>
        <ul className="nav-grid pointer-events-auto flex gap-px border border-line bg-line">
          {t.links.map((item) => {
            const current = isCurrent(item.href);
            return (
              <li key={item.href}>
                <NavLink to={item.href} aria-current={current ? "page" : undefined} className="nav-cell">
                  {item.tile && <Tile accent={item.tile.accent} icon={item.tile.icon} />}
                  {item.name}
                  {!current && <kit.arrow size={12} {...iconProps} className="nav-arrow" aria-hidden="true" />}
                </NavLink>
              </li>
            );
          })}
          <li><ThemeCell /></li>
          <li><LangCell /></li>
          <li className="nav-contact-li">
            <Link to={contactHref} aria-current={isCurrent(contactHref) ? "page" : undefined} className="nav-cell nav-cell-contact">
              {t.contact}
              <Mail size={16} {...iconProps} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </nav>

      {/* Phones: the dock (D1 classic) */}
      <nav aria-label={t.nav} className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="relative flex items-stretch gap-1">
          {sheet && (
            <div
              id="dock-sheet"
              className="absolute bottom-[calc(100%+8px)] left-0 right-0 origin-bottom border border-line bg-surface p-2 shadow-lg motion-safe:animate-[sheet-in_200ms_var(--ease-out)]"
            >
              <ul className="flex flex-col">
                {[...t.links, ...t.more].map((item) => (
                  <li key={item.href}>
                    <NavLink
                      to={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className="nav-cell w-full"
                    >
                      {item.tile ? <Tile accent={item.tile.accent} icon={item.tile.icon} /> : <span className="w-[22px]" aria-hidden="true" />}
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-px border-t border-line pt-2">
                <ThemeCell />
                <LangCell />
              </div>
            </div>
          )}
          <div className="flex items-stretch border border-line bg-surface">
            <Link to={lp("/", lang)} aria-label={t.home} aria-current={isCurrent(lp("/", lang)) ? "page" : undefined} className="nav-cell !px-3">
              <Logo variant="monogram" height={14} title="" />
            </Link>
            {t.links.slice(0, 2).map((item) => (
              <NavLink key={item.href} to={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} className="nav-cell !px-3 aria-[current=page]:!bg-tomato aria-[current=page]:!text-charcoal">
                {item.name}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => setSheet((s) => !s)}
              aria-expanded={sheet}
              aria-controls="dock-sheet"
              aria-label={sheet ? t.close : t.menu}
              className="nav-cell !px-3"
            >
              {sheet ? <X size={18} {...iconProps} aria-hidden="true" /> : <Menu size={18} {...iconProps} aria-hidden="true" />}
            </button>
          </div>
          <Link to={contactHref} aria-label={t.contact} className="nav-cell nav-cell-contact w-12 justify-center !px-0">
            <kit.arrow size={18} {...iconProps} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </>
  );
}
