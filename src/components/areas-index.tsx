// The areas list, shared by /areas and /ar/areas: the biggest area as a wide
// tile, the rest as a grid, each with its live units and a bar that compares
// it to the biggest one.

import Link from "next/link";
import { getAreasWithCounts } from "@/lib/data";
import { areaPictures } from "@/lib/area-picture";
import { AreaImg } from "@/components/area-img";
import { formatNumber } from "@/lib/format";
import { type Locale, t, tpl, localizedPath } from "@/lib/i18n";

export function AreasIndex({ locale }: { locale: Locale }) {
  const areas = getAreasWithCounts().filter((a) => a.available > 0);
  const top = areas[0]?.available || 1;

  return (
    <div className="bg-[#F5F5F3]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-[34px] font-black tracking-[-0.03em] text-ink sm:text-[48px]">
          {t("areas.heading", locale)}
        </h1>
        <p className="mt-1.5 text-[15px] text-slate">{tpl("areas.sub.tpl", locale, { n: areas.length })}</p>

        <div className="mt-6 grid auto-rows-[190px] grid-cols-2 gap-3.5 lg:grid-cols-4">
          {areas.map((a, i) => {
            const big = i === 0;
            const imgs = areaPictures(a.slug, a.image_url, a.nawy_id);
            const name = locale === "ar" ? a.name_ar ?? a.name : a.name;
            return (
              <Link
                key={a.nawy_id}
                href={localizedPath(`/areas/${a.slug}`, locale)}
                className={`df-lift relative flex flex-col justify-end overflow-hidden rounded-[18px] bg-[#1E1E1E] text-white ${
                  big ? "col-span-2 row-span-2 gap-3 p-7" : "gap-2 p-[18px]"
                }`}
              >
                <AreaImg srcs={imgs} className="absolute inset-0 h-full w-full object-cover opacity-55" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                {big && (
                  <span className="relative self-start rounded-full bg-white px-3 py-[5px] text-[12px] font-extrabold text-[#141414]">
                    {t("home.most", locale)}
                  </span>
                )}
                <span
                  className={`relative font-black leading-none tracking-[-0.03em] ${
                    big ? "text-[30px] sm:text-[44px]" : "text-[18px] sm:text-[20px]"
                  }`}
                >
                  {name}
                </span>
                <span className={`relative flex items-center gap-2 font-bold text-[#19C37D] ${big ? "text-[15px]" : "text-[13px]"}`}>
                  <span className={`${big ? "df-pulse " : ""}h-2 w-2 rounded-full bg-[#19C37D]`} />
                  {tpl("home.liveUnits.tpl", locale, { n: formatNumber(a.available) })}
                </span>
                <span className="relative h-1 rounded-full bg-white/20">
                  <span
                    className="block h-full rounded-full bg-white"
                    style={{ width: `${Math.max(3, Math.round((a.available / top) * 100))}%` }}
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
