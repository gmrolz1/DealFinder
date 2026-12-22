// The project page, shared by /compounds/[slug] and /ar/compounds/[slug].
// Gallery, a dark strip with the project's numbers, unit types, payment plans,
// the masterplan, then the units twelve at a time.

import Link from "next/link";
import {
  getUnitsByCompound,
  getCompoundGallery,
  getLocalCompoundVideos,
  getAreaName,
  getAreaNameAr,
  getDeveloperOfCompound,
  type Compound,
} from "@/lib/data";
import { getDesignData } from "@/lib/design-projects";
import { formatNumber, formatPrice } from "@/lib/format";
import { t, tpl, localizedPath, type Locale } from "@/lib/i18n";
import { PropertyCard } from "@/components/property-card";
import { Carousel } from "@/components/preview/carousel";
import { CompoundVideo } from "@/components/compound-video";
import { priceRange, span } from "@/components/design/format";
import { MasterplanView } from "@/components/masterplan-view";
import { getPlanGroups, getPlanPins } from "@/lib/masterplan";
import { getPhases, getUnitPhase, phaseKey } from "@/lib/phases";

const PER_PAGE = 12;
const CHIP = "rounded-full border px-4 py-2 text-[13px] font-bold transition";
const PANEL = "rounded-[18px] border border-[#E3E3E0] bg-white p-5 sm:p-6";

export function CompoundPage({
  compound,
  locale,
  page: pageParam,
  type,
  phase: phaseParam,
  editPins = false,
}: {
  compound: Compound;
  locale: Locale;
  page?: string;
  type?: string;
  /** ?phase=<key> — only the units of one phase. */
  phase?: string;
  /** ?pins=edit — place the dots on the master plan (local development only). */
  editPins?: boolean;
}) {
  const isAr = locale === "ar";
  const pick = (en: string | null | undefined, ar: string | null | undefined) => (isAr ? ar ?? en : en) ?? "";
  const base = localizedPath(`/compounds/${compound.slug}`, locale);

  const name = pick(compound.name, compound.name_ar);
  const units = getUnitsByCompound(compound.nawy_id);
  const areaName = isAr ? getAreaNameAr(compound.area_nawy_id) : getAreaName(compound.area_nawy_id);
  const developer = getDeveloperOfCompound(compound);
  const developerName = developer ? pick(developer.name, developer.name_ar) : null;
  const gallery = getCompoundGallery(compound.nawy_id, compound.slug);
  const videos = getLocalCompoundVideos(compound.slug);
  // The live catalogue's view of this project (plans, masterplan, delivery).
  const live = getDesignData().projects.find((p) => p.id === compound.nawy_id) ?? null;

  const prices = units.map((u) => u.price).filter((p): p is number => p != null && p > 0);
  const minPrice = prices.length ? Math.min(...prices) : compound.min_price;
  const maxPrice = prices.length ? Math.max(...prices) : null;
  const priceLabel = formatPrice(minPrice);

  // Types that really have units here, biggest first.
  const typeCounts = new Map<string, { label: string; n: number }>();
  for (const u of units) {
    if (!u.property_type) continue;
    const row = typeCounts.get(u.property_type);
    if (row) row.n++;
    else typeCounts.set(u.property_type, { label: pick(u.property_type, u.property_type_ar), n: 1 });
  }
  const typeList = [...typeCounts].sort((a, b) => b[1].n - a[1].n);
  const activeType = type && typeCounts.has(type) ? type : null;
  // Phases as the Inventory Desk splits them; "" holds the units with no phase named.
  const phases = getPhases(compound.nawy_id);
  const activePhase = phaseParam != null ? phases.find((p) => p.key === phaseParam) ?? null : null;
  const shown = units.filter(
    (u) =>
      (!activeType || u.property_type === activeType) &&
      (!activePhase || phaseKey(getUnitPhase(u.nawy_id)) === activePhase.key),
  );
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = Math.min(Math.max(1, parseInt(pageParam ?? "1", 10) || 1), pages);
  const slice = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (p: number, ty: string | null = activeType, ph: string | null = activePhase ? activePhase.key : null) => {
    const q = new URLSearchParams();
    if (ty) q.set("type", ty);
    if (ph != null) q.set("phase", ph);
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return `${base}${qs ? `?${qs}` : ""}#units`;
  };

  const delivery = live?.readyYear ? span(live.readyYear, live.deliveryTo ?? live.readyYear) : "";
  const facts: [string, string][] = [
    [formatNumber(units.length), t("proj.liveUnits", locale)],
    [priceRange(minPrice, maxPrice), t("proj.priceRange", locale)],
    ...(delivery ? [[delivery, t("design.f.delivery", locale)] as [string, string]] : []),
    ...(live?.minDownPct != null
      ? [[tpl("design.fromDown.tpl", locale, { p: live.minDownPct }), t("design.f.down", locale)] as [string, string]]
      : []),
    ...(live?.maxYears
      ? [[tpl("design.upToYears.tpl", locale, { y: live.maxYears }), t("design.f.years", locale)] as [string, string]]
      : []),
  ];

  return (
    <div className="bg-[#F5F5F3] text-[#141414]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-6 sm:px-6">
        <nav className="text-[13px] font-semibold text-[#6B6B6B]">
          <Link href={localizedPath("/projects", locale)} className="hover:text-[#141414]">
            {t("proj.back", locale)}
          </Link>
          {areaName && <span> / {areaName}</span>}
        </nav>

        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="aspect-[4/3] overflow-hidden rounded-[22px] bg-[#E3E3E0] sm:aspect-[16/9]">
            <Carousel images={gallery} alt={name} aspectRatio="auto" className="!h-full" />
          </div>

          <aside className={`${PANEL} flex flex-col gap-4 self-start`}>
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0B7A4B]">
              <span className="df-pulse h-[9px] w-[9px] rounded-full bg-[#19C37D]" />
              {t("design.live", locale)}
            </p>
            <div>
              <h1 className="text-[30px] font-black leading-[1.02] tracking-[-0.03em] sm:text-[36px]">{name}</h1>
              <p className="mt-1.5 text-[14px] text-[#6B6B6B]">{[areaName, developerName].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="border-t border-[#E3E3E0] pt-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#6B6B6B]">{t("proj.from", locale)}</p>
              <p className="mt-1 text-[30px] font-black tracking-[-0.03em]">{priceLabel}</p>
            </div>
            {developer && (
              <Link
                href={localizedPath(`/developers/${developer.slug}`, locale)}
                className="text-[13px] font-bold text-[#6B6B6B] transition hover:text-[#141414]"
              >
                {tpl("proj.allDev.tpl", locale, { d: developerName ?? "" })}
              </Link>
            )}
          </aside>
        </div>

        {videos.map((video) => (
          <CompoundVideo key={video.src} video={video} name={name} locale={locale} />
        ))}

        <section className="flex flex-wrap overflow-hidden rounded-[22px] bg-[#141414] text-white">
          {facts.map(([value, label]) => (
            <div key={label} className="min-w-[150px] flex-1 border-b border-e border-white/15 px-6 py-6">
              <p className="text-[26px] font-black leading-none tracking-[-0.03em] sm:text-[32px]">{value}</p>
              <p className="mt-2 text-[13px] text-[#A8A8A5]">{label}</p>
            </div>
          ))}
        </section>

        {live && live.types.length > 0 && (
          <section className={PANEL}>
            <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("proj.types", locale)}</h2>
            <div className="mt-3 divide-y divide-[#E3E3E0]">
              {live.types.map((ty) => (
                <div key={ty.type} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <p className="min-w-[130px] text-[16px] font-extrabold">{pick(ty.type, ty.typeAr)}</p>
                  <p className="flex-1 text-[13px] text-[#6B6B6B]">
                    {[
                      tpl("design.units.tpl", locale, { n: formatNumber(ty.count) }),
                      span(ty.minArea, ty.maxArea) && tpl("proj.area.tpl", locale, { r: span(ty.minArea, ty.maxArea) }),
                      ty.maxBeds ? tpl("design.beds.tpl", locale, { r: span(ty.minBeds, ty.maxBeds) }) : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="text-[15px] font-black">{priceRange(ty.minPrice, ty.maxPrice)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {phases.length > 0 && (
          <section className={PANEL}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("proj.phases", locale)}</h2>
              <p className="text-[13px] text-[#6B6B6B]">
                {tpl("proj.phasesSub.tpl", locale, { n: formatNumber(phases.filter((p) => p.key).length) })}
              </p>
            </div>
            <div className="mt-3 divide-y divide-[#E3E3E0]">
              {phases.map((ph) => (
                <Link
                  key={ph.key || "none"}
                  href={href(1, null, ph.key)}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 transition hover:opacity-70"
                >
                  <p className={`min-w-[170px] text-[16px] font-extrabold ${ph.key ? "" : "text-[#6B6B6B]"}`}>
                    {ph.key ? ph.name : t("proj.noPhase", locale)}
                  </p>
                  <p className="flex-1 text-[13px] text-[#6B6B6B]">
                    {[tpl("design.units.tpl", locale, { n: formatNumber(ph.count) }), ...ph.types.slice(0, 3).map((ty) => ty.label)].join(" · ")}
                  </p>
                  <p className="text-[15px] font-black">{priceRange(ph.minPrice, ph.maxPrice)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {live && live.plans.length > 0 && (
          <section className={PANEL}>
            <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("design.tabPlans", locale)}</h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {live.plans.slice(0, 12).map((pl) => (
                <span key={`${pl.downPct}-${pl.years}`} className="rounded-[14px] border border-[#E3E3E0] bg-[#F5F5F3] px-4 py-3">
                  <span className="block text-[16px] font-black">
                    {tpl("design.downYears.tpl", locale, { p: pl.downPct, y: pl.years })}
                  </span>
                  <span className="block text-[12px] text-[#6B6B6B]">
                    {tpl("design.planUnits.tpl", locale, { n: formatNumber(pl.count) })}
                  </span>
                </span>
              ))}
            </div>
          </section>
        )}

        {live?.masterplan && (
          <section className={PANEL}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("design.tabMasterplan", locale)}</h2>
              <a href={live.masterplan} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold">
                {t("design.openFull", locale)}
              </a>
            </div>
            <div className="mt-4">
              <MasterplanView
                projectId={compound.nawy_id}
                src={live.masterplan}
                groups={getPlanGroups(compound.nawy_id)}
                pins={getPlanPins(compound.nawy_id)}
                locale={locale}
                edit={editPins && process.env.NODE_ENV !== "production"}
              />
            </div>
          </section>
        )}

        <section id="units" className="flex scroll-mt-24 flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[24px] font-black tracking-[-0.02em] sm:text-[28px]">
              {tpl("proj.unitsTitle.tpl", locale, { n: formatNumber(shown.length) })}
            </h2>
            {shown.length > 0 && (
              <p className="text-[13px] text-[#6B6B6B]">
                {tpl("proj.showing.tpl", locale, {
                  a: (page - 1) * PER_PAGE + 1,
                  b: Math.min(page * PER_PAGE, shown.length),
                  n: formatNumber(shown.length),
                })}
              </p>
            )}
          </div>

          {activePhase && (
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${CHIP} border-[#141414] bg-[#141414] text-white`}>
                {activePhase.key ? activePhase.name : t("proj.noPhase", locale)}
              </span>
              <Link href={`${base}#units`} className={`${CHIP} border-[#E3E3E0] bg-white`}>
                {t("proj.allPhases", locale)}
              </Link>
            </div>
          )}

          {typeList.length > 1 && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              <Link
                href={href(1, null)}
                className={`${CHIP} shrink-0 ${activeType ? "border-[#E3E3E0] bg-white" : "border-[#141414] bg-[#141414] text-white"}`}
              >
                {t("proj.all", locale)}
              </Link>
              {typeList.map(([key, row]) => (
                <Link
                  key={key}
                  href={href(1, key)}
                  className={`${CHIP} shrink-0 ${activeType === key ? "border-[#141414] bg-[#141414] text-white" : "border-[#E3E3E0] bg-white"}`}
                >
                  {row.label} · {formatNumber(row.n)}
                </Link>
              ))}
            </div>
          )}

          {slice.length === 0 ? (
            <p className={`${PANEL} py-12 text-center text-[14px] font-semibold text-[#6B6B6B]`}>{t("proj.none", locale)}</p>
          ) : (
            <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
              {slice.map((u) => (
                <PropertyCard key={u.nawy_id} unit={u} locale={locale} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <div className="mt-2 flex items-center justify-center gap-3">
              {page > 1 ? (
                <Link href={href(page - 1)} className={`${CHIP} border-[#141414] hover:bg-[#141414] hover:text-white`}>
                  {t("proj.prev", locale)}
                </Link>
              ) : (
                <span className={`${CHIP} border-[#E3E3E0] text-[#C9C9C6]`}>{t("proj.prev", locale)}</span>
              )}
              <span className="text-[13px] font-semibold text-[#6B6B6B]">
                {tpl("proj.page.tpl", locale, { a: page, b: formatNumber(pages) })}
              </span>
              {page < pages ? (
                <Link href={href(page + 1)} className={`${CHIP} border-[#141414] bg-[#141414] text-white hover:bg-[#333]`}>
                  {t("proj.next", locale)}
                </Link>
              ) : (
                <span className={`${CHIP} border-[#E3E3E0] text-[#C9C9C6]`}>{t("proj.next", locale)}</span>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
