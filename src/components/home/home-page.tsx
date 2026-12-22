// The home page, shared by / and /ar. No hero: search first, two big doors
// (new launches and the map), then what the inventory holds right now.
// Server component: it reads the store directly.

import Link from "next/link";
import { TopDevelopers } from "@/components/top-developers";
import {
  getStats,
  getAreas,
  getPopularAreas,
  getFeaturedUnits,
  getPropertyTypes,
  getTopDevelopers,
} from "@/lib/data";
import { getDesignData } from "@/lib/design-projects";
import { formatNumber, formatPrice } from "@/lib/format";
import { t, tpl, localizedPath, type Locale } from "@/lib/i18n";
import { areaPicture } from "@/lib/area-picture";
import { UpdatedAgo } from "./updated-ago";

const TYPE_AR: Record<string, string> = {
  Apartment: "شقة",
  Villa: "فيلا",
  Townhouse: "تاون هاوس",
  Twinhouse: "توين هاوس",
  Penthouse: "بنتهاوس",
  Duplex: "دوبلكس",
  Chalet: "شاليه",
  Studio: "ستوديو",
};

// The home types the buyers ask for most, in this order.
const MAIN_TYPES = ["Apartment", "Villa", "Townhouse", "Twinhouse", "Duplex", "Chalet"];

const CARD = "df-lift overflow-hidden rounded-[18px] border border-[#E3E3E0] bg-white text-[#141414]";
const CHIP = "rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md";
const LINE = "border-white/15";

function Dot({ pulse = false, size = 8 }: { pulse?: boolean; size?: number }) {
  return (
    <span
      className={`${pulse ? "df-pulse " : ""}inline-block shrink-0 rounded-full bg-[#19C37D]`}
      style={{ width: size, height: size }}
    />
  );
}

function Heading({ title, more }: { title: React.ReactNode; more?: { label: string; href: string } }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="flex items-center gap-3 text-[22px] font-black tracking-[-0.02em] sm:text-[28px]">{title}</h2>
      {more && (
        <Link href={more.href} className="text-[14px] font-bold transition hover:text-[#6B6B6B]">
          {more.label}
        </Link>
      )}
    </div>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";
  const to = (p: string) => localizedPath(p, locale);
  const pick = (en: string | null, ar: string | null) => (isAr ? ar ?? en : en) ?? "";

  const stats = getStats();
  const allAreas = getAreas();
  const areas = getPopularAreas(5);
  const units = getFeaturedUnits(12);
  const types = getPropertyTypes();
  const developers = getTopDevelopers(5);
  const design = getDesignData();
  const onMap = design.projects.filter((p) => p.lat != null && p.lng != null).length;
  const projects = [...design.projects].sort((a, b) => b.total - a.total).slice(0, 4);
  const topArea = areas[0];

  const field =
    "h-12 rounded-full border border-[#E3E3E0] bg-white px-5 text-[14px] text-[#141414] outline-none focus:border-[#141414]";

  const unitCard = (u: (typeof units)[number], key: string) => {
    // down_payment is a percentage in most rows and an amount in a few.
    const dp = u.down_payment;
    const raw = !dp ? null : dp <= 100 ? dp : u.price ? (dp / u.price) * 100 : null;
    const pct = raw != null && Math.round(raw) > 0 ? Math.round(raw) : null;
    return (
      <Link
        key={key}
        href={to(`/properties/${u.slug}`)}
        className="flex w-[320px] shrink-0 items-center gap-3.5 rounded-[18px] border border-[#E3E3E0] bg-white p-3 text-[#141414]"
      >
        <span className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[12px] bg-[#E3E3E0]">
          {u.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={u.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
          )}
        </span>
        <span className="flex min-w-0 flex-col gap-[3px]">
          <span className="text-[18px] font-black tracking-[-0.01em]">{formatPrice(u.price, u.currency)}</span>
          <span className="truncate text-[13px] text-[#6B6B6B]">
            {[pick(u.property_type, u.property_type_ar), pick(u.compoundName, u.compoundNameAr)].filter(Boolean).join(" · ")}
          </span>
          {pct != null && u.installment_years ? (
            <span className="text-[12px] font-bold text-[#0B7A4B]">
              {tpl("home.downYears.tpl", locale, { p: pct, y: u.installment_years })}
            </span>
          ) : null}
        </span>
      </Link>
    );
  };

  return (
    <div className="bg-[#F5F5F3] text-[#141414]">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 pb-6 pt-6 sm:gap-14 sm:px-6">
        {/* Search, then the two doors */}
        <div className="flex flex-col gap-4">
          <form
            action={to("/properties")}
            className="flex flex-wrap items-center gap-2 rounded-[22px] border border-white bg-white/60 p-3.5 shadow-[0_10px_40px_rgba(20,20,20,0.10)] backdrop-blur-2xl"
          >
            <input name="q" placeholder={t("home.searchPh", locale)} className={`${field} min-w-[200px] flex-1`} />
            <select name="area" className={field} defaultValue="">
              <option value="">{t("home.allAreas", locale)}</option>
              {allAreas.map((a) => (
                <option key={a.nawy_id} value={a.nawy_id}>
                  {pick(a.name, a.name_ar)}
                </option>
              ))}
            </select>
            <select name="type" className={field} defaultValue="">
              <option value="">{t("home.allTypes", locale)}</option>
              {types.map((ty) => (
                <option key={ty} value={ty}>
                  {isAr ? TYPE_AR[ty] ?? ty : ty}
                </option>
              ))}
            </select>
            <button className="h-12 rounded-full bg-[#141414] px-7 text-[14px] font-bold text-white transition hover:bg-[#333]">
              {t("home.search", locale)}
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href={to("/new-launches")}
              className="df-lift relative flex min-h-[300px] flex-col justify-between gap-6 overflow-hidden rounded-[22px] bg-[#141414] p-7 text-white sm:p-8"
            >
              <span
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.09) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                  maskImage: `linear-gradient(${isAr ? "270deg" : "90deg"}, transparent 35%, #000)`,
                }}
              />
              <div className="relative flex max-w-[420px] flex-col gap-3">
                <p className="flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#19C37D]">
                  <Dot pulse size={9} />
                  {t("home.launchLabel", locale)}
                </p>
                <p className="text-[32px] font-black leading-none tracking-[-0.03em] sm:text-[42px]">{t("home.launchTitle", locale)}</p>
                <p className="text-[16px] leading-normal text-[#C9C9C6]">{t("home.launchSub", locale)}</p>
              </div>
              <span className="relative inline-flex h-12 items-center self-start rounded-full bg-white px-[22px] text-[14px] font-bold text-[#141414]">
                {t("home.launchCta", locale)}
              </span>
            </Link>

            <Link
              href={`${to("/projects")}?view=map`}
              className="df-lift relative flex min-h-[300px] flex-col justify-between gap-6 overflow-hidden rounded-[22px] border border-[#E3E3E0] bg-white p-7 sm:p-8"
            >
              <span
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage: "radial-gradient(rgba(20,20,20,.22) 1.4px, transparent 1.6px)",
                  backgroundSize: "18px 18px",
                  maskImage: `linear-gradient(${isAr ? "270deg" : "90deg"}, transparent 40%, #000)`,
                }}
              />
              {[
                ["12%", "26%"],
                ["27%", "52%"],
                ["8%", "68%"],
                ["38%", "30%"],
              ].map(([x, y]) => (
                <span
                  key={x + y}
                  aria-hidden
                  className="df-pulse absolute h-3 w-3 rounded-full border-2 border-white bg-[#19C37D]"
                  style={{ insetInlineEnd: x, top: y }}
                />
              ))}
              <div className="relative flex max-w-[420px] flex-col gap-3">
                <p className="flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0B7A4B]">
                  <Dot pulse size={9} />
                  {t("home.mapLabel", locale)}
                </p>
                <p className="text-[32px] font-black leading-none tracking-[-0.03em] sm:text-[42px]">
                  {tpl("home.mapTitle.tpl", locale, { n: formatNumber(onMap) })}
                </p>
                <p className="text-[16px] leading-normal text-[#6B6B6B]">{t("home.mapSub", locale)}</p>
              </div>
              <span className="relative inline-flex h-12 items-center self-start rounded-full bg-[#141414] px-[22px] text-[14px] font-bold text-white">
                {t("home.mapCta", locale)}
              </span>
            </Link>
          </div>
        </div>

        {/* The numbers, with when they were last updated */}
        <section className="overflow-hidden rounded-[22px] bg-[#141414] text-white">
          <div className={`flex flex-wrap items-center justify-between gap-3 border-b ${LINE} px-6 py-[18px] sm:px-7`}>
            <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#A8A8A5]">
              {t("home.invLabel", locale)}
            </span>
            {design.updatedAt && <UpdatedAgo iso={design.updatedAt} locale={locale} />}
          </div>
          <div className="flex flex-wrap">
            <div className={`min-w-[280px] flex-[2] border-b ${LINE} px-6 py-8 sm:px-7 lg:border-b-0 lg:border-e`}>
              <p className="text-[clamp(64px,8.2vw,128px)] font-black leading-[0.85] tracking-[-0.05em]">{formatNumber(stats.units)}</p>
              <p className="mt-3.5 text-[20px] font-extrabold tracking-[-0.01em] sm:text-[22px]">{t("home.unitsLine", locale)}</p>
              <p className="mt-1.5 text-[14px] text-[#A8A8A5]">{t("home.unitsSub", locale)}</p>
            </div>
            {(
              [
                [stats.compounds, "home.projects", "home.projectsSub"],
                [stats.developers, "home.developers", "home.developersSub"],
                [stats.areas, "home.areas", "home.areasSub"],
              ] as const
            ).map(([n, label, sub], i) => (
              <div
                key={label}
                className={`flex min-w-[150px] flex-1 flex-col justify-end px-6 py-8 sm:px-7 ${i < 2 ? `border-e ${LINE}` : ""}`}
              >
                <p className="text-[44px] font-black leading-[0.9] tracking-[-0.04em] sm:text-[64px]">{formatNumber(n)}</p>
                <p className="mt-2 text-[18px] font-extrabold">{t(label, locale)}</p>
                <p className="text-[13px] text-[#A8A8A5]">{t(sub, locale)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* A moving row of real units */}
        <section className="flex flex-col gap-[18px]">
          <Heading
            title={
              <>
                <Dot pulse size={10} />
                {t("home.latest", locale)}
              </>
            }
            more={{ label: tpl("home.allUnits.tpl", locale, { n: formatNumber(stats.units) }), href: to("/properties") }}
          />
          <div
            className="overflow-hidden"
            style={{ maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)" }}
          >
            <div className="df-marquee flex w-max gap-3.5">
              {units.map((u) => unitCard(u, `a${u.nawy_id}`))}
              {units.map((u) => unitCard(u, `b${u.nawy_id}`))}
            </div>
          </div>
        </section>

        {/* Where the units are */}
        {topArea && (
          <section className="flex flex-col gap-[18px]">
            <Heading
              title={t("home.where", locale)}
              more={{ label: tpl("home.allAreasLink.tpl", locale, { n: stats.areas }), href: to("/areas") }}
            />
            <div className="grid auto-rows-[170px] grid-cols-2 gap-3.5 lg:grid-cols-4">
              {areas.map((a, i) => {
                const big = i === 0;
                const img = areaPicture(a.slug, a.image_url, a.nawy_id);
                return (
                  <Link
                    key={a.nawy_id}
                    href={to(`/areas/${a.slug}`)}
                    className={`df-lift relative flex flex-col justify-end overflow-hidden rounded-[18px] bg-[#1E1E1E] text-white ${
                      big ? "col-span-2 row-span-2 gap-3 p-7" : "gap-2 p-[18px]"
                    }`}
                  >
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-55" />
                    )}
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                    {big && (
                      <span className="relative self-start rounded-full bg-white px-3 py-[5px] text-[12px] font-extrabold text-[#141414]">
                        {t("home.most", locale)}
                      </span>
                    )}
                    <span className={`relative font-black leading-none tracking-[-0.03em] ${big ? "text-[30px] sm:text-[44px]" : "text-[18px] sm:text-[20px]"}`}>
                      {pick(a.name, a.name_ar)}
                    </span>
                    <span className={`relative flex items-center gap-2 font-bold text-[#19C37D] ${big ? "text-[15px]" : "text-[13px]"}`}>
                      <Dot pulse={big} />
                      {tpl("home.liveUnits.tpl", locale, { n: formatNumber(a.available) })}
                    </span>
                    <span className="relative h-1 rounded-full bg-white/20">
                      <span
                        className="block h-full rounded-full bg-white"
                        style={{ width: `${Math.max(4, Math.round((a.available / topArea.available) * 100))}%` }}
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* By type */}
        <section className="flex flex-col gap-[18px]">
          <Heading title={t("home.byType", locale)} />
          <div className="flex flex-wrap gap-3">
            {MAIN_TYPES.filter((ty) => types.includes(ty)).map((ty) => (
              <Link
                key={ty}
                href={`${to("/properties")}?type=${encodeURIComponent(ty)}`}
                className="df-lift flex min-w-[150px] flex-1 flex-col gap-1 rounded-[14px] border border-[#E3E3E0] bg-white p-5"
              >
                <span className="text-[20px] font-black tracking-[-0.01em]">{isAr ? TYPE_AR[ty] ?? ty : ty}</span>
                <span className="text-[13px] text-[#6B6B6B]">{t("home.seeUnits", locale)}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top projects */}
        <section className="flex flex-col gap-[18px]">
          <Heading
            title={t("home.topProjects", locale)}
            more={{ label: tpl("home.allProjects.tpl", locale, { n: formatNumber(design.projects.length) }), href: to("/projects") }}
          />
          <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((p) => (
              <Link key={p.id} href={`${to("/projects")}?view=map&project=${encodeURIComponent(p.slug)}`} className={`${CARD} flex flex-col`}>
                <div className="relative aspect-[16/10] bg-[#E3E3E0]">
                  {p.images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                  {p.maxYears ? (
                    <span className={`${CHIP} absolute start-3 top-3 px-[11px] py-[5px] text-[12px] font-bold`}>
                      {tpl("design.years.tpl", locale, { y: p.maxYears })}
                    </span>
                  ) : null}
                  {p.areaName && (
                    <span className={`${CHIP} absolute bottom-3 start-3 px-3 py-[5px] text-[12px] font-medium`}>
                      {pick(p.areaName, p.areaNameAr)}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <p className="text-[21px] font-black tracking-[-0.02em]">{pick(p.name, p.nameAr)}</p>
                    {p.developerName && (
                      <p className="mt-0.5 text-[13px] text-[#6B6B6B]">
                        {tpl("home.by.tpl", locale, { d: pick(p.developerName, p.developerNameAr) })}
                      </p>
                    )}
                  </div>
                  <p className="text-[13px] leading-normal text-[#6B6B6B]">
                    {p.types.slice(0, 3).map((ty) => pick(ty.type, ty.typeAr)).join(" · ")}
                  </p>
                  <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-[#E3E3E0] pt-3">
                    <span className="text-[13px] text-[#6B6B6B]">{tpl("design.units.tpl", locale, { n: formatNumber(p.total) })}</span>
                    {p.minPrice ? (
                      <span className="text-[16px] font-black">{tpl("home.from.tpl", locale, { p: formatPrice(p.minPrice) })}</span>
                    ) : null}
                  </div>
                  <p className="flex items-center gap-2 text-[12px] font-bold text-[#0B7A4B]">
                    <Dot />
                    {t("design.live", locale)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Top developers */}
        <section className="flex flex-col gap-[18px]">
          <Heading
            title={t("home.topDevs", locale)}
            more={{ label: tpl("home.allDevs.tpl", locale, { n: stats.developers }), href: to("/developers") }}
          />
          <TopDevelopers developers={developers} locale={locale} />
        </section>
      </div>
    </div>
  );
}
