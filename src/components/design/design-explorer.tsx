"use client";

// /projects — the project explorer. Filter bar (search, area, unit
// type, max price), a Cards / Map switch, a grid of project cards that rise
// in, and a slide-in project panel. Data comes in as props (built on the
// server by lib/design-projects.ts); nothing is fetched here.

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useSearchParams } from "next/navigation";
import type { ProjectSummary } from "@/lib/design-projects";
import { t, tpl, type Locale } from "@/lib/i18n";
import { ProjectCard } from "./project-card";
import { ProjectPanel } from "./project-panel";
import { fmt, priceRange, shortDate, shortPrice } from "./format";
import type { DesignPoint } from "./design-map";

const DesignMap = dynamic(() => import("./design-map").then((m) => m.DesignMap), {
  ssr: false,
  loading: () => <div className="h-[620px] w-full animate-pulse border border-data bg-data" />,
});

const PAGE = 24;
const PRICE_CAPS = [3_000_000, 5_000_000, 10_000_000, 20_000_000];

export function DesignExplorer({
  projects,
  updatedAt = null,
  locale,
  initialView = "cards",
  initialSlug,
}: {
  projects: ProjectSummary[];
  updatedAt?: string | null;
  locale: Locale;
  /** From the address: ?view=map opens the map, ?project=<slug> opens that project's panel. */
  initialView?: "cards" | "map";
  initialSlug?: string;
}) {
  const isAr = locale === "ar";
  const [q, setQ] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [cap, setCap] = useState(0);
  // The view lives in the address (?view=map), so the header's Map link and
  // this switch always agree. Changing it does not reload the page.
  const pathname = usePathname() || "/projects";
  const viewParam = useSearchParams().get("view");
  const view: "cards" | "map" = viewParam == null ? initialView : viewParam === "map" ? "map" : "cards";
  const setView = (v: "cards" | "map") => window.history.pushState(null, "", v === "map" ? `${pathname}?view=map` : `${pathname}?view=cards`);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<ProjectSummary | null>(
    () => (initialSlug && projects.find((p) => p.slug === initialSlug)) || null
  );

  const areas = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of projects)
      if (p.areaName) m.set(p.areaName, (isAr ? p.areaNameAr : p.areaName) ?? p.areaName);
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [projects, isAr]);

  const types = useMemo(() => {
    const m = new Map<string, { n: number; ar: string | null }>();
    for (const p of projects)
      for (const ty of p.types) {
        const e = m.get(ty.type) ?? { n: 0, ar: null };
        e.n += ty.count;
        e.ar = e.ar ?? ty.typeAr;
        m.set(ty.type, e);
      }
    return [...m.entries()]
      .sort((a, b) => b[1].n - a[1].n)
      .map(([k, e]) => [k, isAr ? e.ar ?? k : k] as const);
  }, [projects, isAr]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (area && p.areaName !== area) return false;
      if (type && !p.types.some((ty) => ty.type === type)) return false;
      if (cap && !(p.minPrice && p.minPrice <= cap)) return false;
      if (!needle) return true;
      return [p.name, p.nameAr, p.areaName, p.areaNameAr, p.developerName, p.developerNameAr]
        .some((s) => s?.toLowerCase().includes(needle));
    });
  }, [projects, q, area, type, cap]);

  const units = list.reduce((n, p) => n + p.total, 0);
  const totalUnits = useMemo(() => projects.reduce((n, p) => n + p.total, 0), [projects]);
  const areaLabel = useMemo(() => new Map(areas), [areas]);
  const topAreas = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of projects) if (p.areaName) m.set(p.areaName, (m.get(p.areaName) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [projects]);

  const points: DesignPoint[] = useMemo(
    () =>
      list
        .filter((p) => p.lat != null && p.lng != null)
        .map((p) => ({
          id: p.id,
          lat: p.lat as number,
          lng: p.lng as number,
          name: isAr ? p.nameAr ?? p.name : p.name,
          area: isAr ? p.areaNameAr : p.areaName,
          price: priceRange(p.minPrice, p.maxPrice),
        })),
    [list, isAr]
  );

  const reset = () => setShown(PAGE);
  const field =
    "h-11 rounded-full border border-[#E3E3E0] bg-white/70 px-4 text-[13px] text-[#141414] outline-none transition focus:border-[#141414]";

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-[#F5F5F3] text-[#141414]">
      <style>{`
        @keyframes eg-pulse { 0% { box-shadow: 0 0 0 0 rgba(25,195,125,.6) } 100% { box-shadow: 0 0 0 12px rgba(25,195,125,0) } }
        @keyframes eg-drift { from { transform: translate(0,0) } to { transform: translate(40px,-24px) } }
        .eg-pulse { animation: eg-pulse 1.4s ease-out infinite }
        .eg-drift { animation: eg-drift 9s ease-in-out infinite alternate }
        @media (prefers-reduced-motion: reduce) { .eg-pulse, .eg-drift, .df-rise, .df-slide, .df-fade { animation: none !important; opacity: 1 !important } }
        @keyframes df-rise { from { opacity:0; transform: translateY(14px) } to { opacity:1; transform:none } }
        @keyframes df-slide-in { from { transform: translateX(${isAr ? "-" : ""}100%) } to { transform:none } }
        @keyframes df-fade-in { from { opacity:0 } to { opacity:1 } }
        .df-rise { opacity:0; animation: df-rise .45s ease forwards }
        .df-slide { animation: df-slide-in .3s ease }
        .df-fade { animation: df-fade-in .3s ease }
      `}</style>

      <section className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 pb-6 pt-8 sm:px-6">
        <div>
          <p className="flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#0B7A4B]">
            <span className="eg-pulse h-2.5 w-2.5 rounded-full bg-[#19C37D]" />
            {t("design.live", locale)}
            {updatedAt && <span>· {tpl("design.updated.tpl", locale, { d: shortDate(updatedAt, isAr) })}</span>}
          </p>
          <h1 className="mt-3 max-w-3xl text-[34px] font-black leading-[1.02] tracking-[-0.03em] sm:text-[52px]">
            {tpl("design.heroTitle.tpl", locale, { u: fmt(totalUnits), p: fmt(projects.length) })}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6B6B6B]">{t("design.heroSub", locale)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {topAreas.map(([name, n]) => (
            <button
              key={name}
              onClick={() => { setArea(name); reset(); }}
              className={`rounded-[14px] border px-4 py-3 text-start transition ${
                area === name ? "border-[#141414] bg-[#141414] text-white" : "border-[#E3E3E0] bg-white hover:border-[#141414]"
              }`}
            >
              <span className="block text-[22px] font-black leading-none">{fmt(n)}</span>
              <span className={`mt-1 block text-[11px] font-semibold ${area === name ? "text-[#C9C9C6]" : "text-[#6B6B6B]"}`}>
                {areaLabel.get(name) ?? name}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="sticky top-[84px] z-30 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 rounded-[22px] border border-white/70 bg-white/70 p-3 shadow-[0_10px_40px_rgba(20,20,20,0.10)] backdrop-blur-xl">
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); reset(); }}
            placeholder={t("design.search", locale)}
            className={`${field} w-full sm:w-64`}
          />
          <select value={area} onChange={(e) => { setArea(e.target.value); reset(); }} className={field}>
            <option value="">{t("design.allAreas", locale)}</option>
            {areas.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <select value={type} onChange={(e) => { setType(e.target.value); reset(); }} className={field}>
            <option value="">{t("design.allTypes", locale)}</option>
            {types.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <select value={cap} onChange={(e) => { setCap(Number(e.target.value)); reset(); }} className={field}>
            <option value={0}>{t("design.anyPrice", locale)}</option>
            {PRICE_CAPS.map((c) => (
              <option key={c} value={c}>{tpl("design.upTo.tpl", locale, { v: shortPrice(c) })}</option>
            ))}
          </select>
          <div className="ms-auto flex rounded-full border border-[#E3E3E0] bg-white/70 p-1">
            {(["cards", "map"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-full px-5 py-2 text-[12px] font-bold transition ${
                  view === v ? "bg-[#141414] text-white" : "text-[#141414] hover:bg-[#F5F5F3]"
                }`}
              >
                {t(v === "cards" ? "design.cards" : "design.map", locale)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <p className="mb-4 flex items-center gap-2.5 text-[14px] font-bold text-[#141414]">
          <span className="eg-pulse h-2 w-2 rounded-full bg-[#19C37D]" />
          {tpl("design.count.tpl", locale, { p: fmt(list.length), u: fmt(units) })}
        </p>

        {list.length === 0 ? (
          <p className="py-16 text-center text-[14px] text-[#6B6B6B]">{t("design.noResults", locale)}</p>
        ) : view === "cards" ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.slice(0, shown).map((p, i) => (
                <ProjectCard key={p.id} p={p} locale={locale} index={i % PAGE} onOpen={setOpen} />
              ))}
            </div>
            {shown < list.length && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setShown((n) => n + PAGE)}
                  className="rounded-full bg-[#141414] px-8 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#333]"
                >
                  {t("design.showMore", locale)}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="mb-2 text-[12px] text-[#6B6B6B]">{t("design.mapHint", locale)}</p>
            <DesignMap
              points={points}
              rtl={isAr}
              onSelect={(id) => setOpen(list.find((p) => p.id === id) ?? null)}
            />
          </>
        )}
      </div>

      {open && <ProjectPanel p={open} locale={locale} onClose={() => setOpen(null)} />}
    </div>
  );
}
