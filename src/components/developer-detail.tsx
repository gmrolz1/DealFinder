import Link from "next/link";
import {
  getDeveloperBySlug,
  getCompoundsByDeveloper,
  getUnitsByDeveloper,
  getAreaName,
  getAreaNameAr,
  type Developer,
} from "@/lib/data";
import { formatNumber, formatPrice } from "@/lib/format";
import { readyYear } from "@/lib/conversion";
import { type Locale, t, tpl, localizedPath } from "@/lib/i18n";

const NBSP = " ";

const pick = <T,>(en: T, ar: T | null | undefined, locale: Locale): T =>
  locale === "ar" ? ar ?? en : en;

const fmtPriceLocale = (
  n: number | null | undefined,
  locale: Locale
): string => {
  if (n == null || n <= 0)
    return locale === "ar" ? "السعر عند الطلب" : "Price on request";
  if (locale === "ar") {
    if (n >= 1_000_000) {
      const m = n / 1_000_000;
      return `${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)} مليون`;
    }
    if (n >= 1000) return `${Math.round(n / 1000)} ألف`;
    return `${n}`;
  }
  return formatPrice(n).replace(/^EGP /, "");
};

export function DeveloperDetail({
  dev,
  locale,
}: {
  dev: Developer;
  locale: Locale;
}) {
  const isAr = locale === "ar";
  const name = pick(dev.name, dev.name_ar, locale);
  const about = pick(dev.about, dev.about_ar, locale);
  const faqs = pick(dev.faqs, dev.faqs_ar, locale);

  const compounds = getCompoundsByDeveloper(dev.nawy_id);
  const units = getUnitsByDeveloper(dev.nawy_id);
  const hasInventory = units.length > 0;

  const prices = units
    .map((u) => u.price)
    .filter((p): p is number => typeof p === "number" && p > 0);
  const minPrice = prices.length ? Math.min(...prices) : dev.min_price;
  // areas
  const compoundAreas = [
    ...new Set(
      compounds
        .map((c) => (c.area_nawy_id ? getAreaName(c.area_nawy_id) : null))
        .filter((n): n is string => Boolean(n))
    ),
  ];
  const areaArByEn = new Map<string, string>();
  for (let i = 0; i < dev.areas.length; i++) {
    if (dev.areas[i] && dev.areas_ar[i])
      areaArByEn.set(dev.areas[i], dev.areas_ar[i]);
  }
  const areaNamesEn = compoundAreas.length > 0 ? compoundAreas : dev.areas;
  const areaNames = isAr
    ? areaNamesEn.map((a) => areaArByEn.get(a) ?? a)
    : areaNamesEn;

  const pageUrl = localizedPath(`/developers/${dev.slug}`, locale);

  // ── SEO structured data (kept) ────────────────────────────────────────
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name,
    url: pageUrl,
    ...(dev.logo_url ? { logo: dev.logo_url, image: dev.logo_url } : {}),
    ...(dev.established_year
      ? { foundingDate: String(dev.established_year) }
      : {}),
    description: about ?? undefined,
    address: { "@type": "PostalAddress", addressCountry: "EG" },
    areaServed: areaNames.map((a) => ({ "@type": "Place", name: a })),
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: localizedPath("/", locale) },
      { "@type": "ListItem", position: 2, name: t("nav.developers", locale), item: localizedPath("/developers", locale) },
      { "@type": "ListItem", position: 3, name, item: pageUrl },
    ],
  };

  // Projects with live units first, biggest first.
  const projects = [...compounds].sort((x, y) => y.available - x.available);
  const PANEL = "rounded-[18px] border border-[#E3E3E0] bg-white";
  const facts: [string, string][] = [
    [formatNumber(units.length), t("dev.homesAvailable", locale)],
    [formatNumber(compounds.length), t("dev.projects", locale)],
    [formatNumber(areaNames.length), t("dev.areas", locale)],
    [fmtPriceLocale(minPrice, locale), t("dev.startingFrom", locale)],
  ];

  return (
    <div className="bg-[#F5F5F3] text-[#141414]" dir={isAr ? "rtl" : "ltr"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-6 sm:px-6">
        <nav className="text-[13px] font-semibold text-[#6B6B6B]">
          <Link href={localizedPath("/developers", locale)} className="hover:text-[#141414]">
            {t("nav.developers", locale)}
          </Link>
          <span>{NBSP}/{NBSP}{name}</span>
        </nav>

        {/* Who they are */}
        <section className={`${PANEL} flex flex-wrap items-center gap-6 p-6 sm:p-8`}>
          <span className="grid h-[112px] w-[112px] shrink-0 place-items-center overflow-hidden rounded-[22px] border border-[#E3E3E0] bg-white text-[44px] font-black shadow-[0_8px_24px_rgba(20,20,20,0.08)]">
            {dev.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={dev.logo_url} alt="" className="h-full w-full object-contain p-3" />
            ) : (
              name.charAt(0)
            )}
          </span>
          <div className="min-w-[240px] flex-1">
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0B7A4B]">
              {hasInventory && <span className="df-pulse h-[9px] w-[9px] rounded-full bg-[#19C37D]" />}
              {t("dev.label", locale)}
              {dev.established_year ? ` · ${t("dev.establishedShort", locale)} ${dev.established_year}` : ""}
            </p>
            <h1 className="mt-2 text-[34px] font-black leading-none tracking-[-0.03em] sm:text-[52px]">{name}</h1>
            {about && <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#6B6B6B]">{about}</p>}
          </div>
        </section>

        {/* Their numbers */}
        <section className="flex flex-wrap overflow-hidden rounded-[22px] bg-[#141414] text-white">
          {facts.map(([value, label]) => (
            <div key={label} className="min-w-[150px] flex-1 border-b border-e border-white/15 px-6 py-6">
              <p className="text-[30px] font-black leading-none tracking-[-0.03em] sm:text-[40px]">{value}</p>
              <p className="mt-2 text-[13px] text-[#A8A8A5]">{label}</p>
            </div>
          ))}
        </section>

        {/* Projects */}
        {projects.length > 0 && (
          <section className="flex flex-col gap-[18px]">
            <h2 className="text-[24px] font-black tracking-[-0.02em] sm:text-[28px]">
              {t("dev.projects", locale)} · {formatNumber(projects.length)}
            </h2>
            <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
              {projects.map((c) => {
                const area = c.area_nawy_id
                  ? isAr
                    ? getAreaNameAr(c.area_nawy_id) ?? getAreaName(c.area_nawy_id)
                    : getAreaName(c.area_nawy_id)
                  : null;
                const year = readyYear(c.ready_by);
                return (
                  <Link
                    key={c.nawy_id}
                    href={localizedPath(`/compounds/${c.slug}`, locale)}
                    className={`df-lift ${PANEL} flex flex-col overflow-hidden`}
                  >
                    <div className="relative aspect-[16/10] bg-[#E3E3E0]">
                      {c.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                      )}
                      {year && (
                        <span className="absolute start-3 top-3 rounded-full border border-white/30 bg-black/60 px-[11px] py-[5px] text-[12px] font-bold text-white backdrop-blur-md">
                          {tpl("design.ready.tpl", locale, { y: year })}
                        </span>
                      )}
                      {area && (
                        <span className="absolute bottom-3 start-3 rounded-full border border-white/30 bg-black/60 px-3 py-[5px] text-[12px] font-medium text-white backdrop-blur-md">
                          {area}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <p className="text-[21px] font-black tracking-[-0.02em]">{pick(c.name, c.name_ar, locale)}</p>
                      <p className="text-[13px] leading-normal text-[#6B6B6B]">
                        {(isAr && c.property_types_ar.length ? c.property_types_ar : c.property_types).slice(0, 3).join(" · ")}
                      </p>
                      <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-[#E3E3E0] pt-3">
                        <span className={`flex items-center gap-2 text-[13px] font-bold ${c.available > 0 ? "text-[#0B7A4B]" : "text-[#6B6B6B]"}`}>
                          {c.available > 0 && <span className="h-2 w-2 rounded-full bg-[#19C37D]" />}
                          {tpl("home.liveUnits.tpl", locale, { n: formatNumber(c.available) })}
                        </span>
                        {c.min_price ? (
                          <span className="text-[15px] font-black">
                            {tpl("home.from.tpl", locale, { p: fmtPriceLocale(c.min_price, locale) })}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Where they build */}
        {areaNames.length > 0 && (
          <section className={`${PANEL} p-5 sm:p-6`}>
            <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("dev.areas", locale)}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {areaNames.map((a) => (
                <span key={a} className="rounded-full border border-[#E3E3E0] bg-[#F5F5F3] px-4 py-2 text-[13px] font-bold">
                  {a}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Questions */}
        {faqs.length > 0 && (
          <section className={`${PANEL} p-5 sm:p-6`}>
            <h2 className="text-[22px] font-black tracking-[-0.02em]">
              {name} — {t("section.faqHeading", locale)}
            </h2>
            <div className="mt-3 divide-y divide-[#E3E3E0]">
              {faqs.map((f, i) => (
                <details key={i} className="group" {...(i === 0 ? { open: true } : {})}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-extrabold">
                    {f.q}
                    <span className="shrink-0 text-[20px] font-black text-[#6B6B6B] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 pe-8 text-[14px] leading-relaxed text-[#6B6B6B]">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <p className="text-[12px] text-[#6B6B6B]">{t("dev.pricesUpdated", locale)}</p>
      </div>
    </div>
  );
}

// Locale-aware metadata used by both EN and AR routes.
export function developerMetadata(slug: string, locale: Locale) {
  const dev = getDeveloperBySlug(slug);
  if (!dev) {
    return {
      title: locale === "ar" ? "مطور — DealFinder" : "Developer — DealFinder",
    };
  }
  const name = pick(dev.name, dev.name_ar, locale);
  const title =
    pick(dev.meta_title, dev.meta_title_ar, locale) ?? `${name} — DealFinder`;
  const description =
    pick(dev.meta_description, dev.meta_description_ar, locale) ?? undefined;
  const path = localizedPath(`/developers/${dev.slug}`, locale);
  const altPath = localizedPath(`/developers/${dev.slug}`, locale === "ar" ? "en" : "ar");
  return {
    title,
    description,
    keywords: [
      name,
      `${name} ${locale === "ar" ? "مشاريع" : "projects"}`,
      `${name} ${locale === "ar" ? "عقارات" : "properties"}`,
      `${name} ${locale === "ar" ? "أسعار" : "prices"}`,
      ...((locale === "ar" ? dev.areas_ar : dev.areas) || []).map(
        (a: string) => `${name} ${a}`
      ),
    ],
    alternates: {
      canonical: path,
      languages: {
        en: localizedPath(`/developers/${dev.slug}`, "en"),
        ar: localizedPath(`/developers/${dev.slug}`, "ar"),
        "x-default": localizedPath(`/developers/${dev.slug}`, "en"),
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: "DealFinder",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
      images: dev.logo_url ? [{ url: dev.logo_url }] : undefined,
    },
    twitter: { card: "summary" as const, title, description },
    other: { "x-alt-path": altPath },
  };
}
