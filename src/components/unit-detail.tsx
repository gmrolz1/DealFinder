// One unit's page, shared by /properties/[slug] and /ar/properties/[slug].
// Gallery and price, then where the unit sits (developer → project → phase),
// its details, and more units from the same project. No call-to-action.

import Link from "next/link";
import {
  type EnrichedUnit,
  getUnitGallery,
  getSimilarUnits,
  getCompoundBySlug,
  getDeveloperOfCompound,
  getCompoundsByDeveloper,
  getUnitsByCompound,
} from "@/lib/data";
import { formatFull, formatNumber, formatReadyBy } from "@/lib/format";
import { t, tpl, localizedPath, type Locale } from "@/lib/i18n";
import { monthlyPayment, downPaymentPct, formatPriceCompact } from "@/lib/conversion";
import { PropertyCard } from "@/components/property-card";
import { Carousel } from "@/components/preview/carousel";
import { priceRange } from "@/components/design/format";
import { getPhases, getUnitPhase, phaseKey } from "@/lib/phases";

const PANEL = "rounded-[18px] border border-[#E3E3E0] bg-white p-5 sm:p-6";
const LABEL = "text-[12px] font-bold uppercase tracking-[0.1em] text-[#6B6B6B]";

// Catalogue finishing codes (Nawy's vocabulary; PropertyHub units are mapped onto it).
const FINISH: Record<string, [string, string]> = {
  finished: ["Finished", "متشطب"],
  not_finished: ["Core & shell", "بدون تشطيب"],
  semi_finished: ["Semi-finished", "نصف تشطيب"],
  furnished: ["Furnished", "مفروش"],
  flexi_finished: ["Flexi finishing", "تشطيب مرن"],
};

export function UnitDetail({ unit, locale = "en" }: { unit: EnrichedUnit; locale?: Locale }) {
  const isAr = locale === "ar";
  const pick = (en: string | null | undefined, ar: string | null | undefined) => (isAr ? ar ?? en : en) ?? "";

  const compound = unit.compoundSlug ? getCompoundBySlug(unit.compoundSlug) : null;
  const developer = compound ? getDeveloperOfCompound(compound) : null;
  const projectName = pick(unit.compoundName, unit.compoundNameAr);
  const developerName = developer ? pick(developer.name, developer.name_ar) : pick(unit.developerName, unit.developerNameAr);
  const areaName = pick(unit.areaName, unit.areaNameAr);
  const propertyType = pick(unit.property_type, unit.property_type_ar);
  const heading = [propertyType, projectName].filter(Boolean).join(" · ") || pick(unit.title, unit.title_ar);

  const projectHref = compound ? localizedPath(`/compounds/${compound.slug}`, locale) : null;
  const developerHref = developer ? localizedPath(`/developers/${developer.slug}`, locale) : null;
  const projectUnits = compound ? getUnitsByCompound(compound.nawy_id) : [];
  const developerProjects = developer ? getCompoundsByDeveloper(developer.nawy_id).length : 0;

  // The phase this unit sits in, with that phase's own numbers.
  const phaseName = getUnitPhase(unit.nawy_id);
  const phase = compound && phaseName ? getPhases(compound.nawy_id).find((p) => p.key === phaseKey(phaseName)) ?? null : null;
  const phaseHref = projectHref && phase ? `${projectHref}?phase=${encodeURIComponent(phase.key)}#units` : null;

  const images = getUnitGallery(unit, 12);
  const monthly = monthlyPayment(unit);
  const downPct = downPaymentPct(unit);
  const finishing = unit.finishing ? FINISH[unit.finishing]?.[isAr ? 1 : 0] ?? unit.finishing : null;

  const deal: [string, string, string | null][] = [
    ...(unit.down_payment
      ? [[t("unit.down", locale), formatPriceCompact(unit.down_payment), downPct != null ? tpl("unit.pct.tpl", locale, { p: downPct }) : null] as [string, string, string | null]]
      : []),
    ...(monthly ? [[t("unit.monthly", locale), formatPriceCompact(monthly), null] as [string, string, string | null]] : []),
    ...(unit.installment_years
      ? [[t("unit.plan", locale), tpl("unit.years.tpl", locale, { y: unit.installment_years }), null] as [string, string, string | null]]
      : []),
  ];

  const specs: [string, string][] = (
    [
      [t("unit.type", locale), propertyType],
      [t("unit.beds", locale), unit.bedrooms != null ? String(unit.bedrooms) : ""],
      [t("unit.baths", locale), unit.bathrooms != null ? String(unit.bathrooms) : ""],
      [t("unit.area", locale), unit.area_sqm ? tpl("proj.area.tpl", locale, { r: unit.area_sqm }) : ""],
      [t("unit.finishing", locale), finishing ?? ""],
      [t("unit.ready", locale), unit.ready_by ? formatReadyBy(unit.ready_by) : ""],
    ] as [string, string][]
  ).filter(([, v]) => v);

  // Other units of the same project first; the area fills in when the project has none.
  const sameProject = projectUnits.filter((u) => u.nawy_id !== unit.nawy_id).slice(0, 4);
  const more = sameProject.length ? sameProject : getSimilarUnits(unit, 4);
  const moreTitle = sameProject.length
    ? tpl("unit.moreProject.tpl", locale, { p: projectName })
    : tpl("unit.moreArea.tpl", locale, { a: areaName });

  const describe = () => {
    if (isAr) {
      const parts = [
        `${propertyType || "وحدة"} في ${projectName}${areaName ? ` بـ${areaName}` : ""}${
          unit.bedrooms != null ? ` تضم ${unit.bedrooms} غرف نوم` : ""
        }${unit.bathrooms != null ? ` و${unit.bathrooms} حمامات` : ""}${unit.area_sqm ? ` على مساحة ${unit.area_sqm} م²` : ""}.`,
      ];
      if (phase) parts.push(`ضمن مرحلة ${phase.name}.`);
      if (finishing) parts.push(`التسليم: ${finishing}.`);
      if (unit.ready_by) parts.push(`موعد الاستلام ${formatReadyBy(unit.ready_by)}.`);
      if (developerName) parts.push(`من تطوير ${developerName}.`);
      return parts.join(" ");
    }
    const where = [projectName, areaName].filter(Boolean).join(", ");
    const parts = [
      `This ${propertyType ? propertyType.toLowerCase() : "property"}${where ? ` in ${where}` : ""}${
        unit.bedrooms != null ? ` has ${unit.bedrooms} bedroom${unit.bedrooms === 1 ? "" : "s"}` : ""
      }${unit.bathrooms != null ? ` and ${unit.bathrooms} bathroom${unit.bathrooms === 1 ? "" : "s"}` : ""}${
        unit.area_sqm ? ` across ${unit.area_sqm} m²` : ""
      }.`,
    ];
    if (phase) parts.push(`It is part of the ${phase.name} phase.`);
    if (finishing) parts.push(`Delivered ${finishing.toLowerCase()}.`);
    if (unit.ready_by) parts.push(`Ready by ${formatReadyBy(unit.ready_by)}.`);
    if (developerName) parts.push(`Developed by ${developerName}.`);
    return parts.join(" ");
  };

  return (
    <div className="bg-[#F5F5F3] text-[#141414]" dir={isAr ? "rtl" : "ltr"}>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-6 sm:px-6">
        {/* Developer / project / phase — the path down to this unit */}
        <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold text-[#6B6B6B]">
          <Link href={localizedPath("/projects", locale)} className="hover:text-[#141414]">
            {t("proj.back", locale)}
          </Link>
          {developerName && (
            <>
              <span>/</span>
              {developerHref ? (
                <Link href={developerHref} className="hover:text-[#141414]">{developerName}</Link>
              ) : (
                <span>{developerName}</span>
              )}
            </>
          )}
          {projectName && (
            <>
              <span>/</span>
              {projectHref ? (
                <Link href={projectHref} className="hover:text-[#141414]">{projectName}</Link>
              ) : (
                <span>{projectName}</span>
              )}
            </>
          )}
          {phase && phaseHref && phaseKey(phase.name) !== phaseKey(projectName) && (
            <>
              <span>/</span>
              <Link href={phaseHref} className="hover:text-[#141414]">{phase.name}</Link>
            </>
          )}
        </nav>

        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="aspect-[4/3] overflow-hidden rounded-[22px] bg-[#E3E3E0] sm:aspect-[16/9]">
            <Carousel images={images} alt={heading} aspectRatio="auto" className="!h-full" />
          </div>

          <aside className={`${PANEL} flex flex-col gap-4 self-start`}>
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0B7A4B]">
              <span className="df-pulse h-[9px] w-[9px] rounded-full bg-[#19C37D]" />
              {t("design.live", locale)}
            </p>
            <div>
              <h1 className="text-[28px] font-black leading-[1.05] tracking-[-0.03em] sm:text-[32px]">{heading}</h1>
              <p className="mt-1.5 text-[14px] text-[#6B6B6B]">{[areaName, developerName].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="border-t border-[#E3E3E0] pt-4">
              <p className={LABEL}>{t("unit.price", locale)}</p>
              <p className="mt-1 text-[30px] font-black tracking-[-0.03em]">{formatFull(unit.price, unit.currency)}</p>
            </div>
            {deal.length > 0 && (
              <div className="divide-y divide-[#E3E3E0] border-t border-[#E3E3E0]">
                {deal.map(([label, value, sub]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 py-3">
                    <p className="text-[13px] text-[#6B6B6B]">{label}</p>
                    <p className="text-end text-[16px] font-black">
                      {value}
                      {sub && <span className="block text-[12px] font-semibold text-[#6B6B6B]">{sub}</span>}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>

        {/* Developer → project → phase */}
        <section className={PANEL}>
          <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("unit.where", locale)}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Step
              label={t("unit.developer", locale)}
              name={developerName}
              sub={developerProjects ? tpl("unit.devProjects.tpl", locale, { n: formatNumber(developerProjects) }) : ""}
              href={developerHref}
              logo={developer?.logo_url ?? null}
            />
            <Step
              label={t("unit.project", locale)}
              name={projectName}
              sub={[areaName, projectUnits.length ? tpl("unit.projUnits.tpl", locale, { n: formatNumber(projectUnits.length) }) : ""]
                .filter(Boolean)
                .join(" · ")}
              href={projectHref}
            />
            <Step
              label={t("unit.phase", locale)}
              name={phase?.name ?? t("proj.noPhase", locale)}
              sub={
                phase
                  ? [tpl("unit.phaseUnits.tpl", locale, { n: formatNumber(phase.count) }), priceRange(phase.minPrice, phase.maxPrice)]
                      .filter(Boolean)
                      .join(" · ")
                  : ""
              }
              href={phaseHref}
              muted={!phase}
            />
          </div>
        </section>

        <section className="flex flex-wrap overflow-hidden rounded-[22px] bg-[#141414] text-white">
          {specs.map(([label, value]) => (
            <div key={label} className="min-w-[140px] flex-1 border-b border-e border-white/15 px-6 py-6">
              <p className="text-[24px] font-black capitalize leading-none tracking-[-0.03em] sm:text-[28px]">{value}</p>
              <p className="mt-2 text-[13px] text-[#A8A8A5]">{label}</p>
            </div>
          ))}
        </section>

        <section className={PANEL}>
          <h2 className="text-[22px] font-black tracking-[-0.02em]">{t("unit.overview", locale)}</h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#6B6B6B]">{describe()}</p>
        </section>

        {more.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[24px] font-black tracking-[-0.02em] sm:text-[28px]">{moreTitle}</h2>
              {sameProject.length > 0 && projectHref && (
                <Link href={`${projectHref}#units`} className="text-[13px] font-bold">
                  {t("unit.seeAll", locale)}
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
              {more.map((u) => (
                <PropertyCard key={u.nawy_id} unit={u} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Step({
  label,
  name,
  sub,
  href,
  logo,
  muted = false,
}: {
  label: string;
  name: string;
  sub: string;
  href: string | null;
  logo?: string | null;
  muted?: boolean;
}) {
  const body = (
    <div className="flex h-full items-center gap-3 rounded-[14px] border border-[#E3E3E0] bg-[#F5F5F3] p-4 transition group-hover:border-[#141414]">
      {logo && (
        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[#E3E3E0] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" className="h-full w-full object-contain p-1.5" />
        </span>
      )}
      <div className="min-w-0">
        <p className={LABEL}>{label}</p>
        <p className={`mt-1 truncate text-[17px] font-black tracking-[-0.02em] ${muted ? "text-[#6B6B6B]" : ""}`}>{name || "—"}</p>
        {sub && <p className="mt-0.5 truncate text-[13px] text-[#6B6B6B]">{sub}</p>}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="group block">
      {body}
    </Link>
  ) : (
    body
  );
}
