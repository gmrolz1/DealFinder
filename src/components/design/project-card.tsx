"use client";

// Project card for /design in the EgyDeals identity: soft white card on a
// mist page, glass badges over the photo, and one living colour — green —
// that only marks live inventory. No call-to-action buttons; the whole card
// opens the project panel.

import type { ProjectSummary } from "@/lib/design-projects";
import { t, tpl, type Locale } from "@/lib/i18n";
import { Carousel } from "@/components/preview/carousel";
import { fmt, priceRange, span } from "./format";

const GLASS =
  "border border-white/30 bg-black/60 text-white backdrop-blur-md rounded-full";

export function ProjectCard({
  p,
  locale,
  index,
  onOpen,
}: {
  p: ProjectSummary;
  locale: Locale;
  index: number;
  onOpen: (p: ProjectSummary) => void;
}) {
  const isAr = locale === "ar";
  const name = isAr ? p.nameAr ?? p.name : p.name;
  const area = isAr ? p.areaNameAr : p.areaName;
  const dev = isAr ? p.developerNameAr : p.developerName;
  const chips = p.types.slice(0, 3);
  const extra = p.types.length - chips.length;

  const sizes = span(p.minArea ?? null, p.maxArea ?? null);
  const plan =
    p.minDownPct != null && p.maxYears
      ? tpl("design.downYears.tpl", locale, { p: p.minDownPct, y: p.maxYears })
      : null;

  const badges: string[] = [];
  if (p.readyYear) badges.push(tpl("design.ready.tpl", locale, { y: p.readyYear }));
  if (p.maxYears) badges.push(tpl("design.years.tpl", locale, { y: p.maxYears }));

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(p)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen(p)}
      className="df-rise group flex cursor-pointer flex-col overflow-hidden rounded-[14px] border border-[#E3E3E0] bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(20,20,20,0.12)]"
      style={{ animationDelay: `${Math.min(index, 12) * 50}ms` }}
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="relative">
        <Carousel images={p.images} alt={name} aspectRatio="16/10" />
        {badges.length > 0 && (
          <div
            className={`pointer-events-none absolute top-2.5 ${
              isAr ? "right-2.5" : "left-2.5"
            } flex flex-wrap gap-1.5`}
          >
            {badges.map((b) => (
              <span key={b} className={`${GLASS} px-2.5 py-1 text-[11px] font-bold`}>
                {b}
              </span>
            ))}
          </div>
        )}
        {area && (
          <span
            className={`pointer-events-none absolute bottom-2.5 ${
              isAr ? "right-2.5" : "left-2.5"
            } ${GLASS} px-3 py-1 text-[12px] font-semibold`}
          >
            {area}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[10px] border border-[#E3E3E0] bg-white">
            {p.developerLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.developerLogo} alt={dev ?? ""} className="h-full w-full object-contain" />
            ) : (
              <span className="text-[11px] font-black text-[#141414]">
                {(dev ?? name).slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[17px] font-extrabold tracking-tight text-[#141414]">
              {name}
            </p>
            {dev && (
              <p className="truncate text-[12px] text-[#6B6B6B]">
                {tpl("design.by.tpl", locale, { d: dev })}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 mb-4 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span
              key={c.type}
              className="rounded-full bg-[#F5F5F3] px-2.5 py-1 text-[11px] font-medium text-[#6B6B6B]"
            >
              {(isAr ? c.typeAr ?? c.type : c.type) + ` (${fmt(c.count)})`}
            </span>
          ))}
          {extra > 0 && (
            <span className="rounded-full bg-[#F5F5F3] px-2.5 py-1 text-[11px] font-medium text-[#6B6B6B]">
              {tpl("design.more.tpl", locale, { n: extra })}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-[#E3E3E0] pt-3">
          <span className="text-[13px] text-[#6B6B6B]">
            {tpl("design.primaryUnits.tpl", locale, { n: fmt(p.total) })}
          </span>
          <span className="text-[15px] font-black text-[#141414]" dir="ltr">
            {priceRange(p.minPrice, p.maxPrice)}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px]">
          <p className="flex items-center gap-2 font-bold text-[#0B7A4B]">
            <span className="h-2 w-2 rounded-full bg-[#19C37D]" />
            {t("design.live", locale)}
          </p>
          <p className="flex gap-1.5 text-[#6B6B6B]">
            {plan && <span>{plan}</span>}
            {plan && sizes && <span>·</span>}
            {sizes && <span dir="ltr">{`${sizes} m²`}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
