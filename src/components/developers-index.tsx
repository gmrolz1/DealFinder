import Link from "next/link";
import { TopDevelopers } from "@/components/top-developers";
import { getDevelopersWithCounts } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { type Locale, t, tpl, localizedPath } from "@/lib/i18n";

// The developers list: the five biggest by live units (TopDevelopers), then
// everyone else as compact cards.
export function DevelopersIndex({ locale }: { locale: Locale }) {
  const developers = getDevelopersWithCounts();
  const withInventory = developers.filter((d) => d.available > 0).length;
  const ranked = developers.filter((d) => d.available > 0).slice(0, 5);
  const rest = developers.slice(ranked.length);
  const nameOf = (d: (typeof developers)[number]) => (locale === "ar" ? d.name_ar ?? d.name : d.name);
  const logo = (d: (typeof developers)[number], cls: string) =>
    d.logo_url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={d.logo_url} alt="" loading="lazy" className={`h-full w-full object-contain ${cls}`} />
    ) : (
      nameOf(d).charAt(0)
    );

  return (
    <div className="bg-[#F5F5F3]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-[34px] font-black tracking-[-0.03em] text-ink sm:text-[48px]">
          {t("index.heading.dev", locale)}
        </h1>
        <p className="mt-1.5 text-[15px] text-slate">
          {tpl("index.subtitle.dev.tpl", locale, {
            a: formatNumber(developers.length),
            b: formatNumber(withInventory),
          })}
        </p>

        <div className="mt-6">
          <TopDevelopers developers={ranked} locale={locale} />
        </div>

        <h2 className="mt-10 text-[22px] font-black tracking-[-0.02em] text-ink">{t("devs.rest", locale)}</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((d) => (
            <Link
              key={d.nawy_id}
              href={localizedPath(`/developers/${d.slug}`, locale)}
              className="flex items-center gap-3.5 rounded-[14px] border border-[#E3E3E0] bg-white p-3.5 transition hover:border-[#141414]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[#E3E3E0] bg-white text-[15px] font-extrabold text-ink">
                {logo(d, "p-1")}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-bold text-ink">{nameOf(d)}</span>
                <span className={`block text-[12px] font-semibold ${d.available > 0 ? "text-[#0B7A4B]" : "text-slate"}`}>
                  {d.available > 0
                    ? tpl("index.cardAvailable.tpl", locale, { n: formatNumber(d.available) })
                    : t("index.cardEmpty", locale)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
