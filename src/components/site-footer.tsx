"use client";

// Client component: locale from the LIVE pathname (see site-header.tsx for
// why a prop would freeze at the first-loaded page). The area and developer
// lists come from the root layout, which reads them on the server.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, localizedPath, localeFromPath } from "@/lib/i18n";
import { CHAT_CONFIG } from "@/lib/chat-config";
import { BrandLogo } from "@/components/brand-logo";

const FACEBOOK = "https://www.facebook.com/profile.php?id=61552295002435";

export type FooterLink = { name: string; nameAr: string | null; slug: string };

const NAV: [string, string][] = [
  ["nav.projects", "/projects"],
  ["nav.properties", "/properties"],
  ["nav.areas", "/areas"],
  ["nav.developers", "/developers"],
  ["nav.map", "/projects?view=map"],
  ["nav.newLaunches", "/new-launches"],
];

export function SiteFooter({
  areas = [],
  developers = [],
}: {
  areas?: FooterLink[];
  developers?: FooterLink[];
}) {
  const pathname = usePathname() || "/";
  const locale = localeFromPath(pathname);
  const isAr = locale === "ar";

  const glass =
    "inline-flex items-center rounded-full border border-white/25 bg-white/10 font-bold text-white backdrop-blur-xl transition hover:bg-white/20";
  const col = (title: string, items: { label: string; href: string }[]) => (
    <div className="flex min-w-[150px] flex-1 flex-col gap-3">
      <p className="mb-1 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#8A8A87]">
        {title}
      </p>
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="text-[15px] font-semibold text-white transition hover:text-[#C9C9C6]">
          {i.label}
        </Link>
      ))}
    </div>
  );
  const wa = `https://wa.me/${CHAT_CONFIG.brokerWhatsApp.replace(/\D/g, "")}`;

  return (
    <footer className="px-3 pb-20 pt-10 sm:px-4 md:pb-4">
      <div className="relative overflow-hidden rounded-[28px] bg-[#141414] px-5 pt-12 text-white sm:px-10 sm:pt-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-7 border-b border-white/15 pb-11">
            <div className="flex flex-col gap-3.5">
              <p className="flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#19C37D]">
                <span className="df-pulse h-[9px] w-[9px] rounded-full bg-[#19C37D]" />
                {t("foot.updatedLabel", locale)}
              </p>
              <p className="text-[34px] font-black leading-[0.98] tracking-[-0.035em] sm:text-[56px]">
                {t("foot.cta1", locale)}
                <br />
                {t("foot.cta2", locale)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`tel:${CHAT_CONFIG.brokerPhone}`}
                className="inline-flex h-14 items-center rounded-full bg-white px-7 text-[15px] font-bold text-[#141414] transition hover:bg-[#E3E3E0]"
              >
                {t("foot.call", locale)}
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${glass} h-14 px-7 text-[15px]`}>
                {t("foot.whatsapp", locale)}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-10">
            <div className="flex min-w-[240px] flex-[2] flex-col gap-4">
              <BrandLogo tone="paper" />
              <p className="max-w-[300px] text-[14px] leading-relaxed text-[#C9C9C6]">{t("foot.about", locale)}</p>
            </div>
            {col(
              t("foot.browse", locale),
              NAV.map(([key, href]) => ({ label: t(key, locale), href: localizedPath(href, locale) })),
            )}
            {areas.length > 0 &&
              col(
                t("foot.topAreas", locale),
                areas.map((a) => ({
                  label: (isAr ? a.nameAr : null) ?? a.name,
                  href: localizedPath(`/areas/${a.slug}`, locale),
                })),
              )}
            {developers.length > 0 &&
              col(
                t("foot.topDevs", locale),
                developers.map((d) => ({
                  label: (isAr ? d.nameAr : null) ?? d.name,
                  href: localizedPath(`/developers/${d.slug}`, locale),
                })),
              )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-[12px] text-[#8A8A87]">
            <span>
              © {new Date().getFullYear()} DealFinder · {t("foot.rights", locale)}
            </span>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className={`${glass} h-9 px-3.5`}>
              {t("foot.facebook", locale)}
            </a>
          </div>
        </div>
        <p
          aria-hidden
          dir="ltr"
          className="pointer-events-none mb-[-0.18em] mt-7 select-none whitespace-nowrap text-center text-[15.5vw] font-black uppercase leading-[0.8] tracking-[-0.04em] text-white/[0.07]"
        >
          DealFinder
        </p>
      </div>
    </footer>
  );
}
