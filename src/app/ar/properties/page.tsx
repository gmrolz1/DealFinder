import type { Metadata } from "next";
import Link from "next/link";
import {
  searchUnits,
  getAreas,
  getPropertyTypes,
  type SearchParams,
} from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { PropertyCard } from "@/components/property-card";

const PRICE_OPTS: [string, string][] = [
  ["1000000", "مليون"],
  ["2000000", "2 مليون"],
  ["3000000", "3 مليون"],
  ["5000000", "5 مليون"],
  ["10000000", "10 مليون"],
  ["20000000", "20 مليون"],
  ["50000000", "50 مليون"],
];

const SORT_OPTS: [string, string][] = [
  ["", "موصى به"],
  ["price-asc", "السعر: من الأقل"],
  ["price-desc", "السعر: من الأعلى"],
  ["area-desc", "الأكبر مساحة"],
];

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

function qs(base: SearchParams, override: Partial<SearchParams>): string {
  const merged = { ...base, ...override };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, String(v));
  return `/ar/properties?${p.toString()}`;
}

export const metadata: Metadata = {
  title: "العقارات — DealFinder",
  description: "تصفّح كل الوحدات الأولية في مصر — شقق، فيلات، تاون هاوس وشاليهات. قارن الأسعار وخطط السداد على DealFinder.",
  alternates: {
    canonical: "/ar/properties",
    languages: { en: "/properties", ar: "/ar/properties", "x-default": "/properties" },
  },
};

export default async function PropertiesPageAr({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const sp: SearchParams = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
  );
  const { results, total, page, pages } = searchUnits(sp);
  const areas = getAreas();
  const types = getPropertyTypes();
  const field =
    "h-11 shrink-0 rounded-full border border-data bg-paper px-4 text-[13px] text-ink outline-none focus:border-ink";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-[34px] font-black tracking-[-0.03em] text-ink sm:text-[48px]">
        العقارات
      </h1>
      <p className="mt-1.5 text-[15px] text-slate">
        {formatNumber(total)} وحدة أولية متاحة
      </p>

      <form
        action="/ar/properties"
        className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1"
      >
        <input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="بحث"
          className={`${field} min-w-[150px]`}
        />
        <select name="area" defaultValue={sp.area ?? ""} className={field}>
          <option value="">المنطقة</option>
          {areas.map((a) => (
            <option key={a.nawy_id} value={a.nawy_id}>
              {a.name_ar ?? a.name}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={sp.type ?? ""} className={field}>
          <option value="">النوع</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {TYPE_AR[t] ?? t}
            </option>
          ))}
        </select>
        <select name="beds" defaultValue={sp.beds ?? ""} className={field}>
          <option value="">الغرف</option>
          {[1, 2, 3, 4].map((b) => (
            <option key={b} value={b}>
              {b} غرف
            </option>
          ))}
          <option value="5">5+ غرف</option>
        </select>
        <select name="min" defaultValue={sp.min ?? ""} className={field}>
          <option value="">الحد الأدنى</option>
          {PRICE_OPTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="max" defaultValue={sp.max ?? ""} className={field}>
          <option value="">الحد الأقصى</option>
          {PRICE_OPTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={sp.sort ?? ""} className={field}>
          {SORT_OPTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <button className="shrink-0 rounded-full bg-ink px-6 py-2 text-[13px] font-bold text-paper transition hover:bg-[#333]">
          تطبيق
        </button>
        <Link
          href="/ar/properties"
          className="shrink-0 px-3 py-2 text-[13px] font-semibold text-slate transition hover:text-ink"
        >
          إعادة تعيين
        </Link>
      </form>

      {results.length === 0 ? (
        <div className="mt-12 rounded-[18px] border border-data bg-paper py-16 text-center text-[14px] font-semibold text-slate">
          لا توجد عقارات تطابق هذه الفلاتر
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((u) => (
            <PropertyCard key={u.nawy_id} unit={u} locale="ar" />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-3">
          {page > 1 ? (
            <Link
              href={qs(sp, { page: String(page - 1) })}
              className="rounded-full border border-data bg-paper px-6 py-2.5 text-[13px] font-bold text-ink transition hover:bg-ink hover:text-paper"
            >
              السابق
            </Link>
          ) : (
            <span className="rounded-full border border-data px-6 py-2.5 text-[13px] font-bold text-data">
              السابق
            </span>
          )}
          <span className="text-[13px] font-semibold text-slate">
            {page} / {formatNumber(pages)}
          </span>
          {page < pages ? (
            <Link
              href={qs(sp, { page: String(page + 1) })}
              className="rounded-full border border-data bg-paper px-6 py-2.5 text-[13px] font-bold text-ink transition hover:bg-ink hover:text-paper"
            >
              التالي
            </Link>
          ) : (
            <span className="rounded-full border border-data px-6 py-2.5 text-[13px] font-bold text-data">
              التالي
            </span>
          )}
        </div>
      )}
    </div>
  );
}
