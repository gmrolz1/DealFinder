// Conversion-optimized property card (preview), locale-aware (EN / AR).
//
// Sections, top to bottom:
//   1. Media carousel — unit image + other units' images from the same
//      compound (so every card has a real multi-image carousel today,
//      no new data needed).
//   2. Headline price + property type chip on the image (over the carousel).
//   3. Deal breakdown — Total + 3-tile marketing grid (DOWN / MONTHLY / PLAN).
//   4. Compound + area + developer (subtle, taupe).
//   5. Minimalist specs row (3 / 3 / 187 m²) — big values, tiny labels.
//
// No call-to-action on the card: the whole card opens the unit page, where
// the contact buttons live.

import Link from "next/link";
import {
  type EnrichedUnit,
  getUnitGallery,
} from "@/lib/data";
import { type Locale, localizedPath } from "@/lib/i18n";
import { Carousel } from "./carousel";
import {
  monthlyPayment,
  downPaymentPct,
  unitDealBadges,
  formatPriceCompact,
} from "@/lib/conversion";
import { unitUSP } from "@/lib/usp";
import { formatPrice } from "@/lib/format";

export function PropertyCardV2({
  unit,
  locale = "en",
}: {
  unit: EnrichedUnit;
  locale?: Locale;
}) {
  const isAr = locale === "ar";

  // Localized text on the card itself
  const compoundName = isAr
    ? unit.compoundNameAr ?? unit.compoundName
    : unit.compoundName;
  const areaName = isAr ? unit.areaNameAr ?? unit.areaName : unit.areaName;
  const developerName = isAr
    ? unit.developerNameAr ?? unit.developerName
    : unit.developerName;
  const propertyType = isAr
    ? unit.property_type_ar ?? unit.property_type
    : unit.property_type;
  const title = isAr ? unit.title_ar ?? unit.title : unit.title;
  const compoundLabel = compoundName ?? title;

  // Real multi-image carousel — unit image + sibling units in same compound
  const images = getUnitGallery(unit, 5);
  const monthly = monthlyPayment(unit);
  const downPct = downPaymentPct(unit);
  const badges = unitDealBadges(unit);
  const priceLabel = formatPrice(unit.price, unit.currency);

  const detailHref = localizedPath(`/properties/${unit.slug}`, locale);

  // Localized micro-strings — only used on this card.
  const t = {
    bed: isAr ? "غرفة" : "Bed",
    bath: isAr ? "حمام" : "Bath",
    area: isAr ? "متر²" : "m²",
    down: isAr ? "مقدم" : "Down",
    monthly: isAr ? "شهرياً" : "Monthly",
    plan: isAr ? "خطة" : "Plan",
    yrs: isAr ? "سنة" : "yrs",
    perMonth: isAr ? "في الشهر" : "per month",
    toOwn: isAr ? "حتى التمليك" : "to own",
    ofTotal: isAr ? "من الإجمالي" : "of total",
  };

  return (
    <div
      className="df-lift group flex flex-col overflow-hidden rounded-[18px] border border-data bg-paper"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* ── MEDIA — carousel + overlays ─────────────────────────────────── */}
      <div className="relative">
        <Link
          href={detailHref}
          className="block"
          aria-label={compoundLabel}
        >
          <Carousel images={images} alt={title} aspectRatio="4/3" />
        </Link>

        {propertyType && (
          <span
            className={`pointer-events-none absolute top-2 ${
              isAr ? "right-2" : "left-2"
            } rounded-full border border-white/30 bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md`}
          >
            {propertyType}
          </span>
        )}

        {badges.length > 0 && (
          <div
            className={`pointer-events-none absolute bottom-2 ${
              isAr ? "right-2" : "left-2"
            } flex flex-wrap gap-1`}
          >
            {badges.map((b) => (
              <span
                key={b.key}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border border-white/30 ${
                  b.tone === "highlight"
                    ? "bg-ink text-paper"
                    : "bg-paper text-ink"
                }`}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── BODY — headline price + deal grid + location + specs ───────── */}
      <Link href={detailHref} className="block flex-1 px-4 pb-4 pt-4">
        {/* Headline price */}
        <p className="text-[22px] font-black tracking-tight text-ink leading-none">
          {priceLabel}
        </p>

        {/* Deal breakdown — marketing-driven 3-tile grid */}
        <div className="mt-3 grid grid-cols-3 gap-px border-t border-data bg-data">
          <DealCell
            label={t.down}
            value={
              !unit.down_payment
                ? "—"
                : unit.down_payment <= 100
                  ? `${unit.down_payment}%`
                  : formatPriceCompact(unit.down_payment)
            }
            sub={
              unit.down_payment && unit.down_payment <= 100
                ? t.ofTotal
                : downPct != null
                  ? `${downPct}% ${t.ofTotal}`
                  : null
            }
          />
          <DealCell
            label={t.monthly}
            value={monthly ? formatPriceCompact(monthly) : "—"}
            sub={monthly ? t.perMonth : null}
          />
          <DealCell
            label={t.plan}
            value={
              unit.installment_years
                ? `${unit.installment_years} ${t.yrs}`
                : "—"
            }
            sub={unit.installment_years ? t.toOwn : null}
          />
        </div>

        {/* USP headline → compound → area · dev */}
        <div className="mt-3">
          <p className="truncate text-[12px] font-semibold text-slate">
            {unitUSP(unit, locale)}
          </p>
          <p className="mt-1 truncate text-[16px] font-black tracking-[-0.01em] text-ink">
            {compoundLabel}
          </p>
          <p className="truncate text-[12px] font-medium text-slate">
            {[areaName, developerName].filter(Boolean).join(" · ")}
          </p>
        </div>

        {/* Minimalist specs — number prominent, label tiny */}
        <div className="mt-3 grid grid-cols-3 border-t border-data pt-2">
          <SpecCell value={unit.bedrooms} label={t.bed} />
          <SpecCell value={unit.bathrooms} label={t.bath} />
          <SpecCell value={unit.area_sqm} label={t.area} />
        </div>
      </Link>

    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────

function DealCell({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string | null;
}) {
  return (
    <div className="bg-paper p-2 text-center">
      <p className="text-[11px] font-semibold text-slate">
        {label}
      </p>
      <p className="mt-0.5 text-[13px] font-extrabold tracking-tight text-ink">
        {value}
      </p>
      {sub && (
        <p className="text-[11px] font-semibold text-slate">
          {sub}
        </p>
      )}
    </div>
  );
}

function SpecCell({
  value,
  label,
}: {
  value: number | null | undefined;
  label: string;
}) {
  if (value == null) return <div />;
  return (
    <div className="text-center">
      <p className="text-[18px] font-black leading-none text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold text-slate">
        {label}
      </p>
    </div>
  );
}
