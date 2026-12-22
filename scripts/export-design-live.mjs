// scripts/export-design-live.mjs — the live catalogue → src/data/design-live.json
// for the /design pages. Reads only what the public (anon) key may read:
// areas, developers, compounds and live units. Facts only.
//
//   NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/export-design-live.mjs
//
// PropertyHub adds what the catalogue lacks (a location, a plan's down payment
// and years) from src/data/ph-extras.json, which is written by hand from a
// read-only query (those tables are not public).

import fs from "node:fs";
import path from "node:path";

const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
if (!base || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."); process.exit(1); }

async function all(table, select, filter = "") {
  const rows = [];
  for (let last = -1; ; ) {
    const url = `${base}/rest/v1/${table}?select=${select}${filter}&nawy_id=gt.${last}&order=nawy_id.asc&limit=1000`;
    const res = await fetch(url, { headers: { apikey: key, authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`${table}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
    last = page[page.length - 1].nawy_id;
  }
}

const pos = (xs) => xs.filter((x) => typeof x === "number" && x > 0);
const lo = (xs) => (xs.length ? Math.min(...xs) : null);
const hi = (xs) => (xs.length ? Math.max(...xs) : null);
const n = (v) => (v == null || v === "" ? null : Number(v));
const year = (d) => (d ? Number(String(d).slice(0, 4)) : null);

const [areas, devs, compounds, units] = await Promise.all([
  all("areas", "nawy_id,name,name_ar"),
  all("developers", "nawy_id,name,name_ar,logo_url,merged_into"),
  all("compounds", "nawy_id,name,name_ar,slug,area_nawy_id,developer_nawy_id,lat,lng,image_url,location,status,launch_stage,delivery_from"),
  all("units", "nawy_id,compound_nawy_id,property_type,bedrooms,bathrooms,area_sqm,finishing,price,down_payment,installment_years,delivery_date,price_per_meter,inventory_updated_at,source,building,floor_number,garden_area,maintenance_pct", "&live=is.true"),
]);

const extrasFile = path.join(process.cwd(), "src/data/ph-extras.json");
const extras = fs.existsSync(extrasFile) ? JSON.parse(fs.readFileSync(extrasFile, "utf8")) : {};
const areaBy = new Map(areas.map((a) => [a.nawy_id, a]));
const devBy = new Map(devs.map((d) => [d.nawy_id, d]));
const devOf = (id) => { let d = devBy.get(id); for (let i = 0; d?.merged_into && i < 5; i++) d = devBy.get(d.merged_into) ?? d; return d; };
const byCompound = new Map();
for (const u of units) { const k = u.compound_nawy_id; if (k == null) continue; (byCompound.get(k) ?? byCompound.set(k, []).get(k)).push(u); }

function types(list) {
  const by = new Map();
  for (const u of list) { const k = u.property_type ?? "Other"; (by.get(k) ?? by.set(k, []).get(k)).push(u); }
  return [...by.entries()].map(([type, l]) => {
    const a = pos(l.map((u) => (n(u.area_sqm) ? Math.round(n(u.area_sqm)) : null)));
    const b = l.map((u) => u.bedrooms).filter((x) => typeof x === "number");
    const ba = l.map((u) => u.bathrooms).filter((x) => typeof x === "number" && x > 0);
    const p = pos(l.map((u) => n(u.price)));
    return { type, typeAr: null, count: l.length, minArea: lo(a), maxArea: hi(a), minBeds: lo(b), maxBeds: hi(b), minBaths: lo(ba), maxBaths: hi(ba), minPrice: lo(p), maxPrice: hi(p) };
  }).sort((x, y) => y.count - x.count);
}

function plans(list) {
  const by = new Map();
  for (const u of list) {
    const price = n(u.price), years = n(u.installment_years);
    if (!price || !years) continue;
    const downPct = n(u.down_payment) ? Math.round((100 * n(u.down_payment)) / price) : 0;
    const k = `${downPct}|${years}`;
    const p = by.get(k);
    if (p) p.count++; else by.set(k, { downPct, years, count: 1 });
  }
  return [...by.values()].sort((a, b) => b.count - a.count).slice(0, 6);
}

const projects = compounds.map((c) => {
  const list = byCompound.get(c.nawy_id) ?? [];
  if (!list.length) return null;
  const x = extras[c.nawy_id] ?? {};
  const area = areaBy.get(c.area_nawy_id), dev = devOf(c.developer_nawy_id);
  const prices = pos(list.map((u) => n(u.price)));
  const pl = plans(list);
  const years = pos(list.map((u) => year(u.delivery_date))).filter((y) => y > 2000 && y < 2060);
  const ppm = pos(list.map((u) => n(u.price_per_meter))).map(Math.round);
  const sizes = pos(list.map((u) => (n(u.area_sqm) ? Math.round(n(u.area_sqm)) : null)));
  const maint = pos(list.map((u) => n(u.maintenance_pct)));
  const floors = list.map((u) => n(u.floor_number)).filter((f) => f != null && f >= 0 && f < 80);
  const updated = list.map((u) => u.inventory_updated_at).filter(Boolean).sort().pop() ?? null;
  const ph = list.filter((u) => u.source === "propertyhub").length;
  const fin = new Map();
  for (const u of list) if (u.finishing) fin.set(u.finishing, (fin.get(u.finishing) ?? 0) + 1);
  return {
    id: c.nawy_id, slug: c.slug, name: c.name, nameAr: c.name_ar ?? null,
    areaId: c.area_nawy_id ?? null, areaName: area?.name ?? null, areaNameAr: area?.name_ar ?? area?.name ?? null,
    developerName: dev?.name ?? null, developerNameAr: dev?.name_ar ?? dev?.name ?? null, developerLogo: dev?.logo_url ?? null,
    images: c.image_url ? [c.image_url] : [],
    lat: n(c.lat) ?? x.lat ?? null, lng: n(c.lng) ?? x.lng ?? null,
    readyYear: lo(years), deliveryTo: hi(years),
    total: list.length, minPrice: lo(prices), maxPrice: hi(prices),
    minDownPct: pl.length ? Math.min(...pl.map((p) => p.downPct)) : x.down ?? null,
    maxYears: pl.length ? Math.max(...pl.map((p) => p.years)) : x.years ?? null,
    types: types(list), plans: pl,
    location: c.location ?? null, status: c.status ?? null, launchStage: c.launch_stage ?? null,
    minArea: lo(sizes), maxArea: hi(sizes), minPpm: lo(ppm), maxPpm: hi(ppm),
    finishing: [...fin.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k),
    buildings: new Set(list.map((u) => u.building).filter(Boolean)).size,
    gardens: list.filter((u) => n(u.garden_area) > 0).length,
    minFloor: lo(floors), maxFloor: hi(floors),
    minMaint: lo(maint), maxMaint: hi(maint),
    fromPropertyHub: ph, fromNawy: list.length - ph,
    planCount: pl.length || x.plans || 0,
    // PropertyHub's own picture of the project's master plan, on its files host.
    masterplan: /^[0-9a-f-]{36}$/.test(x.mp ?? "") ? `https://files.propertyhub.site/project-plan/${x.mp}.webp` : null,
    updatedAt: updated ? updated.slice(0, 10) : null,
  };
}).filter(Boolean).sort((a, b) => b.total - a.total);

const out = { exportedAt: new Date().toISOString(), units: units.length, projects };
fs.writeFileSync(path.join(process.cwd(), "src/data/design-live.json"), JSON.stringify(out));
// Live units grouped by building zone, for projects that have a master plan
// picture — the dots on the plan (src/data/masterplan-pins.json) count these.
// "13 - 104" belongs to zone "13"; "225B" to the pattern "###B".
const zoneOf = (b) => { if (!b) return "other"; const i = b.lastIndexOf(" - "); return i > 0 ? b.slice(0, i) : b.replace(/\d/g, "#"); };
const mpGroups = {};
for (const p of projects) {
  if (!p.masterplan) continue;
  const by = new Map();
  for (const u of byCompound.get(p.id) ?? []) { const k = zoneOf(u.building); (by.get(k) ?? by.set(k, []).get(k)).push(u); }
  mpGroups[p.id] = [...by.entries()].map(([key, l]) => {
    const names = [...new Set(l.map((u) => u.building).filter(Boolean))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    const pr = pos(l.map((u) => n(u.price)));
    const ty = new Map(); for (const u of l) ty.set(u.property_type ?? "Other", (ty.get(u.property_type ?? "Other") ?? 0) + 1);
    const plain = key.includes("#") && names.length;
    return { key, label: key === "other" ? null : plain ? (names.length > 1 ? `${names[0]} – ${names[names.length - 1]}` : names[0]) : key,
      count: l.length, buildings: names.length, minPrice: lo(pr), maxPrice: hi(pr), types: [...ty.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t) };
  }).sort((a, b) => b.count - a.count);
}
fs.writeFileSync(path.join(process.cwd(), "src/data/masterplan-groups.json"), JSON.stringify(mpGroups));
const have = (f) => projects.filter(f).length;
console.log(`${projects.length} projects, ${units.length} live units. With: location ${have((p) => p.lat != null)}, plan ${have((p) => p.minDownPct != null)}, delivery ${have((p) => p.readyYear)}, picture ${have((p) => p.images.length)}, masterplan ${have((p) => p.masterplan)}, PropertyHub units ${have((p) => p.fromPropertyHub)}. Newest update ${projects.map((p) => p.updatedAt).filter(Boolean).sort().pop()}.`);
