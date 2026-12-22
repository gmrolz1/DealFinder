import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { magnetik } from "@/lib/fonts";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tabbar";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { ConversionTracking } from "@/components/analytics/conversion-tracking";
import { Preloader } from "@/components/design/preloader";
import { HtmlLangSync } from "@/components/html-lang-sync";
import { localeFromPath, isRtl } from "@/lib/i18n";
import { isStandalonePath } from "@/lib/leads";
import { getPopularAreas, getTopDevelopers } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "DealFinder — Egypt Property Marketplace",
  description:
    "Browse primary apartments, villas and chalets from trusted developers across Egypt.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const h = await headers();
  const rawPath = h.get("x-pathname") ?? "/";
  // /newcapital and /tagamo3 are clean ad aliases that rewrite to the Arabic
  // landings — normalize them so locale (RTL) and standalone chrome resolve.
  const AD_ALIASES: Record<string, string> = {
    "/newcapital": "/ar/new-capital",
    "/tagamo3": "/ar/fifth-settlement",
  };
  const pathname = AD_ALIASES[rawPath] ?? rawPath;
  const locale = localeFromPath(pathname);
  const dir = isRtl(locale) ? "rtl" : "ltr";
  // Standalone (no DealFinder chrome): campaign landings + dashboard.
  const standalone = isStandalonePath(pathname);
  // Footer link lists (the footer is a client component and cannot read the store).
  const footAreas = standalone ? [] : getPopularAreas(5).map((a) => ({ name: a.name, nameAr: a.name_ar, slug: a.slug }));
  const footDevs = standalone ? [] : getTopDevelopers(5).map((d) => ({ name: d.name, nameAr: d.name_ar, slug: d.slug }));

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning className={`${magnetik.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        <ConversionTracking />
        <HtmlLangSync />
        {standalone ? (
          <main className="flex-1">{children}</main>
        ) : (
          <>
            {/* Hide the preloader before paint when it already played this visit. */}
            <script
              dangerouslySetInnerHTML={{
                __html: "try{if(sessionStorage.getItem('df_pre'))document.documentElement.dataset.pre='seen'}catch(e){}",
              }}
            />
            <Preloader locale={locale} />
            <SiteHeader />
            <main className="flex-1 bg-[#F5F5F3] pb-16 md:pb-0">{children}</main>
            <SiteFooter areas={footAreas} developers={footDevs} />
            <MobileTabBar />
          </>
        )}
      </body>
    </html>
  );
}
