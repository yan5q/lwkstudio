/**
 * Navigation (brand manual 04.6–04.9).
 * Desktop: logo and link grid sit in the page container (--page-max wide, --gutter sides), so
 * they line up with the body's edges. The logo is
 * its own layer with mix-blend-mode: difference (a shared wrapper would isolate it).
 * Phones: a dock at the bottom within thumb reach, same links, same order. It carries the
 * monogram, so the wordmark on top simply scrolls away with the page.
 * Max five links; the Tomato cell / arrow tile is the one contact action.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowUpRight01Icon, Cancel01Icon, Cursor02Icon, Mail01Icon, Menu01Icon, Moon02Icon, PackageIcon,
  SourceCodeIcon, Store01Icon, Sun03Icon, UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { lp, switchPath, useLang } from "@/lib/i18n";
import { useTheme } from "./themeContext";
import { Logo } from "./Logo";
import type { Accent } from "@/data/site";

interface NavItem {
  name: string;
  href: string;
  tile?: { accent: Accent; icon: IconSvgElement };
}

/** Nav icons: Hugeicons outlines, stroke 1.75 so the line weight matches the 500-weight labels. */
function Icon({ icon, size = 16 }: { icon: IconSvgElement; size?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.75} aria-hidden="true" />;
}

function NavTile({ accent, icon }: { accent: Accent; icon: IconSvgElement }) {
  return (
    <span className={`tile nav-tile bg-tile-${accent}`} aria-hidden="true">
      <Icon icon={icon} />
    </span>
  );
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
      { name: "Služby", href: "/services", tile: { accent: "tomato", icon: SourceCodeIcon } },
      { name: "Projekty", href: "/projects", tile: { accent: "apricot", icon: PackageIcon } },
      { name: "Ukázky", href: "/ukazky", tile: { accent: "cobalt", icon: Cursor02Icon } },
      { name: "Obory", href: "/obory", tile: { accent: "pool", icon: Store01Icon } },
      { name: "Studio", href: "/about", tile: { accent: "butter", icon: UserMultipleIcon } },
    ],
    more: [
      { name: "Blog", href: "/blog" },
      { name: "Ceník", href: "/cenik" },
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
      { name: "Services", href: "/en/services", tile: { accent: "tomato", icon: SourceCodeIcon } },
      { name: "Work", href: "/en/projects", tile: { accent: "apricot", icon: PackageIcon } },
      { name: "Studio", href: "/en/about", tile: { accent: "butter", icon: UserMultipleIcon } },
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

/** Theme and language share one cell: two controls split by a short hairline. */
function UtilCell() {
  const { theme, toggleTheme } = useTheme();
  const lang = useLang();
  const t = copy[lang];
  const { pathname } = useLocation();
  const dark = theme === "dark";
  const other = lang === "cs" ? "en" : "cs";
  return (
    <div className="nav-util">
      <button type="button" onClick={toggleTheme} className="nav-util-btn" aria-label={dark ? t.theme[1] : t.theme[0]}>
        <Icon icon={dark ? Sun03Icon : Moon02Icon} />
      </button>
      <span className="nav-util-sep" aria-hidden="true" />
      <Link
        to={switchPath(pathname, other)}
        hrefLang={other}
        lang={other}
        className="nav-util-btn font-mono text-xs"
        aria-label={other === "en" ? "English version" : "Česká verze"}
      >
        {other.toUpperCase()}
      </Link>
    </div>
  );
}

/** One row of the top bar, laid out exactly like the page container. */
const barRow = "pointer-events-none inset-x-0 top-(--nav-top) z-50 mx-auto flex h-11 w-full max-w-(--page-max) items-center px-(--gutter)";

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
      {/* Logo: its own layer so it blends against whatever is under it */}
      <div className={`${barRow} absolute mix-blend-difference lg:fixed`}>
        <Link to={lp("/", lang)} aria-label={t.home} className="pointer-events-auto inline-flex min-h-11 items-center text-paper">
          <Logo variant="wordmark" height={30} title="" />
        </Link>
      </div>

      {/* Desktop: the link grid, right edge on the container's right edge */}
      <nav aria-label={t.nav} className={`${barRow} fixed !hidden justify-end lg:!flex`}>
        <ul className="nav-grid pointer-events-auto flex">
          {t.links.map((item) => {
            const current = isCurrent(item.href);
            return (
              <li key={item.href}>
                <NavLink to={item.href} aria-current={current ? "page" : undefined} className="nav-cell">
                  {item.tile && <NavTile accent={item.tile.accent} icon={item.tile.icon} />}
                  {item.name}
                  {/* always rendered so every cell keeps its width when it becomes the current page */}
                  <span className="nav-arrow inline-flex"><Icon icon={ArrowUpRight01Icon} size={13} /></span>
                </NavLink>
              </li>
            );
          })}
          <li><UtilCell /></li>
          <li>
            <Link to={contactHref} aria-current={isCurrent(contactHref) ? "page" : undefined} className="nav-cell nav-cell-contact">
              {t.contact}
              <Icon icon={Mail01Icon} />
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
                      {item.tile ? <NavTile accent={item.tile.accent} icon={item.tile.icon} /> : <span className="w-6" aria-hidden="true" />}
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex border-t border-line pt-2">
                <UtilCell />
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
              <Icon icon={sheet ? Cancel01Icon : Menu01Icon} size={18} />
            </button>
          </div>
          <Link to={contactHref} aria-label={t.contact} className="nav-cell nav-cell-contact w-12 justify-center !px-0">
            <Icon icon={ArrowUpRight01Icon} size={18} />
          </Link>
        </div>
      </nav>
    </>
  );
}
