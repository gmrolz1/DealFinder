// Project-level summaries for the /design page (Nawy-style project cards,
// map and project panel). Server-only: reads the same JSON store as the rest
// of the site through lib/data.ts. Facts only — no copied marketing text.

import fs from "node:fs";
import path from "node:path";
import {
  getAreas,
  getCompoundsByArea,
  getDeveloperOfCompound,
  getLocalCompoundImages,
  getUnitsGroupedByCompound,
  type Unit,
} from "@/lib/data";

export type TypeSummary = {
  type: string;
  typeAr: string | null;
  count: number;
  minArea: number | null;
  maxArea: number | null;
  minBeds: number | null;
  maxBeds: number | null;
  minBaths?: number | null;
  maxBaths?: number | null;
  minPrice: number | null;
  maxPrice: number | null;
};

export type PlanSummary = { downPct: number; years: number; count: number };

export type ProjectSummary = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  areaId: number | null;
  areaName: string | null;
  areaNameAr: string | null;
  developerName: string | null;
  developerNameAr: string | null;
  developerLogo: string | null;
  images: string[];
  lat: number | null;
  lng: number | null;
  readyYear: number | null;
  total: number;
  minPrice: number | null;
  maxPrice: number | null;
  minDownPct: number | null;
  maxYears: number | null;
  types: TypeSummary[];
  plans: PlanSummary[];
  // Only in the live export (scripts/export-design-live.mjs):
  deliveryTo?: number | null;
  location?: string | null;
  minArea?: number | null;
  maxArea?: number | null;
  minPpm?: number | null;
  maxPpm?: number | null;
  finishing?: string[];
  buildings?: number;
  gardens?: number;
  minFloor?: number | null;
  maxFloor?: number | null;
  minMaint?: number | null;
  maxMaint?: number | null;
  planCount?: number;
  masterplan?: string | null;
  updatedAt?: string | null;
};

export type DesignData = { projects: ProjectSummary[]; updatedAt: string | null; live: boolean };

const nums = (xs: (number | null | undefined)[]) =>
  xs.filter((x): x is number => typeof x === "number" && x > 0);
const lo = (xs: number[]) => (xs.length ? Math.min(...xs) : null);
const hi = (xs: number[]) => (xs.length ? Math.max(...xs) : null);

function typeSummaries(units: Unit[]): TypeSummary[] {
  const by = new Map<string, Unit[]>();
  for (const u of units) {
    const k = u.property_type ?? "Other";
    const arr = by.get(k);
    if (arr) arr.push(u);
    else by.set(k, [u]);
  }
  return [...by.entries()]
    .map(([type, list]) => {
      const areas = nums(list.map((u) => (u.area_sqm ? Math.round(u.area_sqm) : null)));
      const beds = list
        .map((u) => u.bedrooms)
        .filter((b): b is number => typeof b === "number");
      const prices = nums(list.map((u) => u.price));
      return {
        type,
        typeAr: list.find((u) => u.property_type_ar)?.property_type_ar ?? null,
        count: list.length,
        minArea: lo(areas),
        maxArea: hi(areas),
        minBeds: beds.length ? Math.min(...beds) : null,
        maxBeds: beds.length ? Math.max(...beds) : null,
        minPrice: lo(prices),
        maxPrice: hi(prices),
      };
    })
    .sort((a, b) => b.count - a.count);
}

/** Distinct (down %, years) plans across the project's units, most common first. */
function planSummaries(units: Unit[]): PlanSummary[] {
  const by = new Map<string, PlanSummary>();
  for (const u of units) {
    if (!u.price || !u.installment_years) continue;
    const downPct = u.down_payment
      ? Math.round((100 * u.down_payment) / u.price)
      : 0;
    const key = `${downPct}|${u.installment_years}`;
    const p = by.get(key);
    if (p) p.count++;
    else by.set(key, { downPct, years: u.installment_years, count: 1 });
  }
  return [...by.values()].sort((a, b) => b.count - a.count).slice(0, 6);
}

/**
 * What /design shows. The live export (the catalogue as the inventory has it
 * now) when the file is there, otherwise the site's older JSON store.
 */
// Kept in memory until the export file changes: building it reads a 1 MB file
// and looks on disk for the pictures of every project.
let _design: { mtime: number; data: DesignData } | null = null;

export function getDesignData(): DesignData {
  const file = path.join(process.cwd(), "src/data/design-live.json");
  if (!fs.existsSync(file)) return { projects: getDesignProjects(), updatedAt: null, live: false };
  const mtime = fs.statSync(file).mtimeMs;
  if (_design && _design.mtime === mtime) return _design.data;
  const live = JSON.parse(fs.readFileSync(file, "utf8")) as { projects: ProjectSummary[] };
  // The export has no Arabic type names or local pictures: take them from the site's store.
  const typeAr = new Map<string, string>();
  for (const list of getUnitsGroupedByCompound().values())
    for (const u of list)
      if (u.property_type && u.property_type_ar && !typeAr.has(u.property_type))
        typeAr.set(u.property_type, u.property_type_ar);
  const projects = live.projects.map((p) => ({
    ...p,
    images: Array.from(new Set([...getLocalCompoundImages(p.slug), ...p.images])).slice(0, 4),
    types: p.types.map((ty) => ({ ...ty, typeAr: typeAr.get(ty.type) ?? null })),
  }));
  const updatedAt = projects.map((p) => p.updatedAt).filter(Boolean).sort().pop() ?? null;
  _design = { mtime, data: { projects, updatedAt, live: true } };
  return _design.data;
}

export function getDesignProjects(): ProjectSummary[] {
  const areas = getAreas();
  const areaById = new Map(areas.map((a) => [a.nawy_id, a]));
  const compounds = getCompoundsByArea(areas.map((a) => a.nawy_id));
  const grouped = getUnitsGroupedByCompound();

  return compounds
    .map((c) => {
      const units = grouped.get(c.nawy_id) ?? [];
      const dev = getDeveloperOfCompound(c);
      const area = c.area_nawy_id ? areaById.get(c.area_nawy_id) : undefined;
      const prices = nums(units.map((u) => u.price));
      const plans = planSummaries(units);
      const images = Array.from(
        new Set(
          [
            ...getLocalCompoundImages(c.slug),
            c.image_url,
            ...units.map((u) => u.image_url),
          ].filter((x): x is string => Boolean(x))
        )
      ).slice(0, 4);
      const ready = c.ready_by ? Math.floor(Number(c.ready_by) / 10000) : null;
      return {
        id: c.nawy_id,
        slug: c.slug,
        name: c.name,
        nameAr: c.name_ar,
        areaId: c.area_nawy_id,
        areaName: area?.name ?? null,
        areaNameAr: area?.name_ar ?? area?.name ?? null,
        developerName: dev?.name ?? null,
        developerNameAr: dev?.name_ar ?? dev?.name ?? null,
        developerLogo: dev?.logo_url ?? null,
        images,
        lat: c.lat,
        lng: c.lng,
        readyYear: ready && ready > 2000 ? ready : null,
        total: units.length,
        minPrice: lo(prices) ?? c.min_price,
        maxPrice: hi(prices),
        minDownPct: plans.length
          ? Math.min(...plans.map((p) => p.downPct))
          : null,
        maxYears: plans.length ? Math.max(...plans.map((p) => p.years)) : null,
        types: typeSummaries(units),
        plans,
      };
    })
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total);
}
