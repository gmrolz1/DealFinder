"use client";

// Client component: locale is derived from the LIVE pathname, not a prop.
// The root layout renders once and never re-renders on client navigation, so
// a prop-passed locale/pathname would freeze at the first page loaded — that
// broke the language toggle (it always pointed at the first page's /ar URL).
// usePathname() updates on every client navigation, so the toggle + nav
// always reflect the page you're actually on.

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/brand-logo";

const noSubscribe = () => () => {};
import {
  type Locale,
  t,
  localizedPath,
  switchLocaleHref,
  localeFromPath,
} from "@/lib/i18n";

const NAV_KEYS: [string, string][] = [
  ["nav.projects", "/projects"],
  ["nav.properties", "/properties"],
  ["nav.areas", "/areas"],
  ["nav.developers", "/developers"],
  ["nav.map", "/projects?view=map"],
  ["nav.newLaunches", "/new-launches"],
];

// Admin-only tab: shown always in the header, but the page itself
// requires the ADMIN_PASSWORD cookie (redirects to /dashboard/login).
const ADMIN_TABS: { href: string; en: string; ar: string }[] = [
  { href: "/inventory", en: "Inventory", ar: "الإنفنتوري" },
];

const LEAD = "cubic-bezier(.2,.9,.3,1)";
const TRAIL = "cubic-bezier(.7,0,.3,1)";

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const mapView = useSearchParams().get("view") === "map";
  const locale: Locale = localeFromPath(pathname);
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";
  const otherLabel = otherLocale === "ar" ? "عربي" : "EN";
  const switchHref = switchLocaleHref(pathname, otherLocale);

  // Admin tabs (Inventory) hidden from public marketplace visitors —
  // only appear once the df_admin cookie is set (after /dashboard/login).
  // df_admin_ui is a non-httpOnly mirror set at login (df_admin itself is
  // httpOnly and cannot be read from JS). Read on every render (each client
  // navigation re-renders via usePathname); the server snapshot is false so
  // hydration matches.
  const isAdmin = useSyncExternalStore(
    noSubscribe,
    () => document.cookie.split(";").some((c) => c.trim().startsWith("df_admin_ui=")),
    () => false,
  );

  // The white pill behind the current tab. It is moved by hand (no state):
  // the edge facing the new tab runs ahead and the other edge is dragged
  // after it, so the pill stretches and then gathers on the new tab.
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const lastLeft = useRef<number | null>(null);
  const place = useCallback((animate: boolean) => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;
    const on = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!on) {
      pill.style.opacity = "0";
      lastLeft.current = null;
      return;
    }
    const left = on.offsetLeft;
    const right = nav.clientWidth - left - on.offsetWidth;
    const from = lastLeft.current;
    const forward = from == null || left >= from;
    pill.style.transition =
      !animate || from == null
        ? "opacity .3s"
        : `left ${forward ? ".7s" : ".32s"} ${forward ? TRAIL : LEAD}, right ${
            forward ? ".32s" : ".7s"
          } ${forward ? LEAD : TRAIL}, opacity .3s`;
    pill.style.left = `${left}px`;
    pill.style.right = `${right}px`;
    pill.style.opacity = "1";
    lastLeft.current = left;
  }, []);
  useLayoutEffect(() => place(true));
  useEffect(() => {
    const again = () => place(false);
    window.addEventListener("resize", again);
    document.fonts?.ready.then(again);
    return () => window.removeEventListener("resize", again);
  }, [place]);


  const bare = pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
  const tab =
    "relative z-10 whitespace-nowrap rounded-full px-[14px] py-[8px] transition-colors duration-300";

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border border-white/90 bg-white/80 py-2 pe-2 ps-4 shadow-[0_10px_36px_rgba(20,20,20,0.14)] backdrop-blur-2xl backdrop-saturate-150">
        <Link href={localizedPath("/", locale)} aria-label="DealFinder">
          <BrandLogo />
        </Link>

        <nav
          ref={navRef}
          className="relative hidden gap-1 rounded-full bg-[#141414]/[0.08] p-[5px] text-[13px] font-bold md:flex"
        >
          <span
            ref={pillRef}
            aria-hidden
            className="absolute bottom-[5px] top-[5px] rounded-full bg-white opacity-0 shadow-[0_2px_10px_rgba(20,20,20,0.16)]"
          />
          {NAV_KEYS.map(([key, href]) => {
            // Projects and Map share one page; ?view=map tells them apart.
            const [path, query] = href.split("?");
            const on = (bare === path || bare.startsWith(path + "/")) && (path !== "/projects" || mapView === !!query);
            return (
              <Link
                key={href}
                href={localizedPath(href, locale)}
                aria-current={on ? "page" : undefined}
                className={`${tab} ${on ? "text-[#141414]" : "text-[#6B6B6B] hover:text-[#141414]"}`}
              >
                {t(key, locale)}
              </Link>
            );
          })}
          {isAdmin &&
            ADMIN_TABS.map((item) => {
              const on = bare.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={on ? "page" : undefined}
                  className={`${tab} ${on ? "text-[#141414]" : "text-[#0B7A4B] hover:text-[#141414]"}`}
                >
                  {locale === "ar" ? item.ar : item.en}
                </Link>
              );
            })}
        </nav>

        <Link
          href={switchHref}
          className="flex h-10 items-center rounded-full border border-[#141414]/20 px-[16px] text-[13px] font-bold text-[#141414] transition hover:bg-[#141414] hover:text-white"
          aria-label={`Switch to ${otherLocale}`}
        >
          {otherLabel}
        </Link>
      </div>
    </header>
  );
}
