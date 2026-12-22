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
  ["1000000", "1M"],
  ["2000000", "2M"],
  ["3000000", "3M"],
  ["5000000", "5M"],
  ["10000000", "10M"],
  ["20000000", "20M"],
  ["50000000", "50M"],
];

const SORT_OPTS: [string, string][] = [
  ["", "Recommended"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["area-desc", "Largest area"],
];

function qs(base: SearchParams, override: Partial<SearchParams>): string {
  const merged = { ...base, ...override };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, String(v));
  return `/properties?${p.toString()}`;
}

export default async function PropertiesPage({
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
        Properties
      </h1>
      <p className="mt-1.5 text-[15px] text-slate">
        {formatNumber(total)} primary {total === 1 ? "home" : "homes"}{" "}
        available
      </p>

      {/* Filters */}
      <form
        action="/properties"
        className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1"
      >
        <input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Search"
          className={`${field} min-w-[150px]`}
        />
        <select name="area" defaultValue={sp.area ?? ""} className={field}>
          <option value="">Area</option>
          {areas.map((a) => (
            <option key={a.nawy_id} value={a.nawy_id}>
              {a.name}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={sp.type ?? ""} className={field}>
          <option value="">Type</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select name="beds" defaultValue={sp.beds ?? ""} className={field}>
          <option value="">Beds</option>
          {[1, 2, 3, 4].map((b) => (
            <option key={b} value={b}>
              {b} beds
            </option>
          ))}
          <option value="5">5+ beds</option>
        </select>
        <select name="min" defaultValue={sp.min ?? ""} className={field}>
          <option value="">Min</option>
          {PRICE_OPTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="max" defaultValue={sp.max ?? ""} className={field}>
          <option value="">Max</option>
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
          Apply
        </button>
        <Link
          href="/properties"
          className="shrink-0 px-3 py-2 text-[13px] font-semibold text-slate transition hover:text-ink"
        >
          Reset
        </Link>
      </form>

      {results.length === 0 ? (
        <div className="mt-12 rounded-[18px] border border-data bg-paper py-16 text-center text-[14px] font-semibold text-slate">
          No properties match these filters
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((u) => (
            <PropertyCard key={u.nawy_id} unit={u} />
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
              Prev
            </Link>
          ) : (
            <span className="rounded-full border border-data px-6 py-2.5 text-[13px] font-bold text-data">
              Prev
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
              Next
            </Link>
          ) : (
            <span className="rounded-full border border-data px-6 py-2.5 text-[13px] font-bold text-data">
              Next
            </span>
          )}
        </div>
      )}
    </div>
  );
}
