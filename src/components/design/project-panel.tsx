"use client";

// Slide-in project panel for /design (Nawy-style "Project details"):
// gallery, developer, unit totals and price range, then two tabs —
// available units grouped by type, and payment plans seen in the data.

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ProjectSummary } from "@/lib/design-projects";
import { localizedPath, t, tpl, type Locale } from "@/lib/i18n";
import { Carousel } from "@/components/preview/carousel";
import { fmt, priceRange, shortDate, shortPrice, span } from "./format";

export function ProjectPanel({
  p,
  locale,
  onClose,
}: {
  p: ProjectSummary;
  locale: Locale;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"facts" | "units" | "plans" | "master">("facts");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const isAr = locale === "ar";
  const name = isAr ? p.nameAr ?? p.name : p.name;
  const area = isAr ? p.areaNameAr : p.areaName;
  const dev = isAr ? p.developerNameAr : p.developerName;
  const years = p.readyYear ? span(p.readyYear, p.deliveryTo ?? p.readyYear) : "";
  const sizes = span(p.minArea ?? null, p.maxArea ?? null);
  const floors = span(p.minFloor ?? null, p.maxFloor ?? null);
  const maint = span(p.minMaint ?? null, p.maxMaint ?? null);
  const ppm =
    p.minPpm && p.maxPpm ? `${shortPrice(p.minPpm)} – ${shortPrice(p.maxPpm)} EGP` : "";
  // Every fact the inventory holds for this project; a row with nothing to say is left out.
  const facts: [string, string, boolean?][] = [
    [t("design.f.location", locale), [p.location, area].filter(Boolean).join(" · ")],
    [t("design.f.delivery", locale), years, true],
    [t("design.f.sizes", locale), sizes ? `${sizes} m²` : "", true],
    [t("design.f.ppm", locale), ppm, true],
    [t("design.f.finishing", locale), (p.finishing ?? []).map((f) => t(`design.fin.${f}`, locale)).join(" · ")],
    [t("design.f.down", locale), p.minDownPct != null ? tpl("design.fromDown.tpl", locale, { p: p.minDownPct }) : ""],
    [t("design.f.years", locale), p.maxYears ? tpl("design.upToYears.tpl", locale, { y: p.maxYears }) : ""],
    [t("design.f.plans", locale), p.planCount ? fmt(p.planCount) : ""],
    [t("design.f.buildings", locale), p.buildings ? fmt(p.buildings) : ""],
    [t("design.f.floors", locale), floors, true],
    [t("design.f.gardens", locale), p.gardens ? fmt(p.gardens) : ""],
    [t("design.f.maint", locale), maint ? `${maint}%` : "", true],
    [t("design.f.updated", locale), shortDate(p.updatedAt, isAr)],
  ];
  const shownFacts = facts.filter(([, v]) => v);

  return (
    <div className="fixed inset-0 z-[1100] flex" dir={isAr ? "rtl" : "ltr"}>
      <button
        aria-label={t("design.close", locale)}
        onClick={onClose}
        className="df-fade flex-1 bg-[#141414]/35 backdrop-blur-sm"
      />
      <aside className="df-slide flex h-full w-full max-w-[440px] shrink-0 flex-col overflow-y-auto overflow-x-hidden border-white/70 bg-white/80 text-[#141414] shadow-[0_0_60px_rgba(20,20,20,0.25)] backdrop-blur-2xl sm:rounded-s-[22px] sm:border-s">
        <div className="flex items-center justify-between border-b border-data px-4 py-3">
          <p className="text-[13px] font-bold text-ink">{name}</p>
          <button
            onClick={onClose}
            className="px-2 text-[20px] leading-none text-slate hover:text-ink"
            aria-label={t("design.close", locale)}
          >
            ×
          </button>
        </div>

        <div className="relative">
          <Carousel images={p.images} alt={name} aspectRatio="16/10" />
          {area && (
            <span
              className={`pointer-events-none absolute bottom-2 ${
                isAr ? "right-2" : "left-2"
              } rounded-full border border-white/30 bg-black/60 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-md`}
            >
              {area}
            </span>
          )}
        </div>

        <div className="border-b border-data p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[10px] border border-[#E3E3E0] bg-white">
              {p.developerLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.developerLogo} alt={dev ?? ""} className="h-full w-full object-contain" />
              ) : (
                <span className="text-[12px] font-black">{(dev ?? name).slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[17px] font-bold text-ink">{name}</p>
              {dev && (
                <p className="truncate text-[12px] text-slate">
                  {tpl("design.by.tpl", locale, { d: dev })}
                </p>
              )}
            </div>
          </div>
          <p className="mt-3 flex items-center gap-2 text-[12px] font-bold text-[#0B7A4B]">
            <span className="eg-pulse h-2 w-2 rounded-full bg-[#19C37D]" />
            {t("design.live", locale)}
          </p>
          <div className="mt-2 flex items-baseline justify-between border-s-[3px] border-[#141414] ps-2">
            <span className="text-[13px] text-slate">
              {tpl("design.primaryUnits.tpl", locale, { n: fmt(p.total) })}
            </span>
            <span className="text-[14px] font-extrabold text-ink" dir="ltr">
              {priceRange(p.minPrice, p.maxPrice)}
            </span>
          </div>
        </div>

        <div className="flex overflow-x-auto border-b border-data text-[13px]">
          {(["facts", "units", "plans", ...(p.masterplan ? (["master"] as const) : [])] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`whitespace-nowrap px-3 py-2.5 font-semibold transition ${
                tab === k ? "border-b-2 border-[#0B7A4B] text-[#141414]" : "text-[#6B6B6B] hover:text-[#141414]"
              }`}
            >
              {t(k === "facts" ? "design.tabFacts" : k === "units" ? "design.tabUnits" : k === "plans" ? "design.tabPlans" : "design.tabMasterplan", locale)}
            </button>
          ))}
        </div>

        <div className="flex-1 p-4">
          {tab === "master" && p.masterplan ? (
            <a href={p.masterplan} target="_blank" rel="noopener noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.masterplan} alt={`${name} masterplan`} loading="lazy" className="w-full rounded-[12px] border border-[#E3E3E0] bg-white" />
              <span className="mt-2 block text-center text-[12px] font-bold text-[#141414] underline">{t("design.openFull", locale)}</span>
            </a>
          ) : tab === "facts" ? (
            <dl className="divide-y divide-[#E3E3E0] rounded-[12px] border border-[#E3E3E0] bg-white/70">
              {shownFacts.map(([k, v, ltr]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 px-3 py-2.5">
                  <dt className="text-[12px] text-[#6B6B6B]">{k}</dt>
                  <dd className="text-end text-[13px] font-bold text-[#141414]" dir={ltr ? "ltr" : undefined}>{v}</dd>
                </div>
              ))}
            </dl>
          ) : tab === "units" ? (
            <div className="space-y-2">
              {p.types.map((ty, i) => {
                const sizes = span(ty.minArea, ty.maxArea);
                const beds = span(ty.minBeds, ty.maxBeds);
                const baths = span(ty.minBaths ?? null, ty.maxBaths ?? null);
                return (
                  <div
                    key={ty.type}
                    className="df-rise flex items-center justify-between rounded-[12px] border border-[#E3E3E0] bg-white/70 p-3"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div>
                      <p className="text-[14px] font-bold text-ink">
                        {isAr ? ty.typeAr ?? ty.type : ty.type}
                      </p>
                      <p className="flex gap-1.5 text-[12px] text-slate">
                        {sizes && <span dir="ltr">{`${sizes} m²`}</span>}
                        {sizes && beds && <span>·</span>}
                        {beds && <span>{tpl("design.beds.tpl", locale, { r: beds })}</span>}
                        {baths && <span>·</span>}
                        {baths && <span>{tpl("design.baths.tpl", locale, { r: baths })}</span>}
                      </p>
                      <p className="text-[12px] text-ink" dir="ltr">
                        {priceRange(ty.minPrice, ty.maxPrice)}
                      </p>
                    </div>
                    <span className="text-[14px] font-bold text-ink">
                      {tpl("design.units.tpl", locale, { n: fmt(ty.count) })}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : p.plans.length ? (
            <div className="space-y-2">
              {p.plans.map((pl, i) => (
                <div
                  key={`${pl.downPct}-${pl.years}`}
                  className="df-rise flex items-center justify-between rounded-[12px] border border-[#E3E3E0] bg-white/70 px-3 py-2.5"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="text-[13px] text-ink">
                    {tpl("design.plan.tpl", locale, { d: pl.downPct, y: pl.years })}
                  </span>
                  <span className="text-[11px] text-slate">
                    {tpl("design.planUnits.tpl", locale, { n: fmt(pl.count) })}
                  </span>
                </div>
              ))}
            </div>
          ) : p.minDownPct != null && p.maxYears ? (
            <div className="rounded-[12px] border border-[#E3E3E0] bg-white/70 px-3 py-2.5 text-[13px] text-ink">
              {tpl("design.fromDown.tpl", locale, { p: p.minDownPct })} · {tpl("design.upToYears.tpl", locale, { y: p.maxYears })}
            </div>
          ) : (
            <p className="text-[13px] text-slate">{t("design.noPlans", locale)}</p>
          )}
        </div>

        <div className="border-t border-data p-4">
          <Link
            href={localizedPath(`/compounds/${p.slug}`, locale)}
            className="block rounded-full bg-[#141414] py-3.5 text-center text-[13px] font-bold text-white transition hover:bg-[#333]"
          >
            {t("design.openPage", locale)}
          </Link>
        </div>
      </aside>
    </div>
  );
}
