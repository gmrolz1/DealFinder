import Link from "next/link";
import { getCompoundsByDeveloper } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { type Locale, t, tpl, localizedPath } from "@/lib/i18n";

type Dev = {
  nawy_id: number;
  slug: string;
  name: string;
  name_ar?: string | null;
  logo_url?: string | null;
  available: number;
  compounds_count?: number | null;
};

// The biggest developers by live units: the first as a dark feature card with
// three of its projects, the rest as ranked rows. Used on the home page and
// at the top of /developers.
export function TopDevelopers({ developers, locale }: { developers: Dev[]; locale: Locale }) {
  const [first, ...others] = developers;
  if (!first) return null;
  const isAr = locale === "ar";
  const nameOf = (d: { name: string; name_ar?: string | null }) => (isAr ? d.name_ar ?? d.name : d.name);
  const top = first.available || 1;
  const logo = (d: Dev, box: string) => (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-[16px] bg-white text-[26px] font-black text-[#141414] ${box}`}>
      {d.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={d.logo_url} alt="" loading="lazy" className="h-full w-full object-contain p-2" />
      ) : (
        nameOf(d).charAt(0)
      )}
    </span>
  );
  const dot = <span className="h-2 w-2 shrink-0 rounded-full bg-[#19C37D]" />;
  const shots = getCompoundsByDeveloper(first.nawy_id)
    .filter((c) => c.image_url)
    .sort((x, y) => y.available - x.available)
    .slice(0, 3);

  return (
    <div className="grid gap-[18px] text-[#141414] lg:grid-cols-[1.1fr_1fr]">
      <Link
        href={localizedPath(`/developers/${first.slug}`, locale)}
        className="df-lift flex flex-col justify-between gap-8 overflow-hidden rounded-[22px] bg-[#141414] p-6 text-white sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          {logo(first, "h-[84px] w-[84px]")}
          <span className="text-[64px] font-black leading-none tracking-[-0.04em] text-white/15">01</span>
        </div>
        <div>
          <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#19C37D]">
            {dot}
            {tpl("home.rank.tpl", locale, { n: 1 })}
          </p>
          <p className="mt-2 text-[34px] font-black leading-none tracking-[-0.03em] sm:text-[44px]">{nameOf(first)}</p>
          <p className="mt-3 text-[15px] text-[#A8A8A5]">
            {tpl("home.liveUnits.tpl", locale, { n: formatNumber(first.available) })}
            {first.compounds_count ? ` · ${tpl("home.devProjects.tpl", locale, { n: formatNumber(first.compounds_count) })}` : ""}
          </p>
        </div>
        {shots.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {shots.map((c) => (
              <span key={c.nawy_id} className="relative block aspect-[4/3] overflow-hidden rounded-[14px] bg-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image_url ?? ""} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2.5 pb-2 pt-6 text-[12px] font-bold">
                  {nameOf(c)}
                </span>
              </span>
            ))}
          </div>
        )}
      </Link>
      <div className="flex flex-col gap-3">
        {others.map((d, i) => (
          <Link
            key={d.nawy_id}
            href={localizedPath(`/developers/${d.slug}`, locale)}
            className="df-lift flex flex-1 items-center gap-4 rounded-[18px] border border-[#E3E3E0] bg-white p-4"
          >
            <span className="w-9 text-[22px] font-black tracking-[-0.03em] text-[#C9C9C6]">{String(i + 2).padStart(2, "0")}</span>
            {logo(d, "h-[60px] w-[60px] border border-[#E3E3E0]")}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[18px] font-black tracking-[-0.02em]">{nameOf(d)}</span>
              <span className="mt-2 block h-1 rounded-full bg-[#ECECE9]">
                <span
                  className="block h-full rounded-full bg-[#141414]"
                  style={{ width: `${Math.max(4, Math.round((d.available / top) * 100))}%` }}
                />
              </span>
            </span>
            <span className="text-end">
              <span className="block text-[20px] font-black leading-none tracking-[-0.02em]">{formatNumber(d.available)}</span>
              <span className="mt-1 flex items-center justify-end gap-1.5 text-[12px] font-bold text-[#0B7A4B]">
                {dot}
                {t("dev.units", locale)}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
