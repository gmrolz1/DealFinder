// scripts/export-phases.mjs — each live unit's phase → src/data/phases.json.
// Same split as the Inventory Desk's "Phases" tab: the phase is read where
// each source keeps it (nawy.units.phase_name, propertyhub.units.phase) and
// matched by the unit's own number at that source. Read only.
//
// Those two tables are not public, so this needs the service role key:
//   node --env-file=.env.local scripts/export-phases.mjs
//
// Output: { at, projects: { [projectId]: PhaseGroup[] }, unit: { [unitId]: phase name } }

import fs from "node:fs";
import path from "node:path";

const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
if (!base || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (.env.local)."); process.exit(1); }

/** Every row of a table, 1000 at a time, walking its own key upward. */
async function all(schema, table, select, idCol, filter = "") {
  const rows = [];
  for (let last = null; ; ) {
    const after = last == null ? "" : `&${idCol}=gt.${encodeURIComponent(last)}`;
    const url = `${base}/rest/v1/${table}?select=${select}${filter}${after}&order=${idCol}.asc&limit=1000`;
    const res = await fetch(url, { headers: { apikey: key, authorization: `Bearer ${key}`, "accept-profile": schema } });
    if (!res.ok) throw new Error(`${schema}.${table}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
    last = page[page.length - 1][idCol];
  }
}

const [units, nawy, ph] = await Promise.all([
  all("public", "units", "nawy_id,compound_nawy_id,property_type,price,source,ph_unit_id", "nawy_id", "&live=is.true"),
  all("nawy", "units", "nawy_id,phase_name", "nawy_id", "&phase_name=not.is.null"),
  all("propertyhub", "units", "id,phase", "id", "&phase=not.is.null"),
]);

const nawyPhase = new Map(nawy.map((r) => [Number(r.nawy_id), r.phase_name]));
const phPhase = new Map(ph.map((r) => [String(r.id), r.phase]));

// The Desk's rules (modules/inventory/features/project/phase-logic.ts).
const EMPTY = new Set(["", "-", "–", "n/a", "na", "none", "null", "no phase"]);
const phaseKey = (name) => { const k = (name ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase(); return EMPTY.has(k) ? "" : k; };
const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

const byProject = new Map();
const unitPhase = {};
for (const u of units) {
  if (u.compound_nawy_id == null) continue;
  const raw = (u.ph_unit_id ? phPhase.get(String(u.ph_unit_id)) : null) ?? (u.source === "nawy" ? nawyPhase.get(Number(u.nawy_id)) : null) ?? null;
  const k = phaseKey(raw);
  const p = byProject.get(u.compound_nawy_id) ?? byProject.set(u.compound_nawy_id, new Map()).get(u.compound_nawy_id);
  const g = p.get(k) ?? p.set(k, { units: [], names: new Map() }).get(k);
  g.units.push(u);
  if (k) { const nm = String(raw).trim().replace(/\s+/g, " "); g.names.set(nm, (g.names.get(nm) ?? 0) + 1); }
}

const projects = {};
let named = 0;
for (const [pid, groups] of byProject) {
  // A project where no source names a phase has nothing to show.
  if (![...groups.keys()].some((k) => k)) continue;
  projects[pid] = [...groups.entries()].map(([k, g]) => {
    const prices = g.units.map((u) => Number(u.price)).filter((x) => x > 0);
    const types = new Map();
    for (const u of g.units) { const t = (u.property_type ?? "").trim(); if (t) types.set(t, (types.get(t) ?? 0) + 1); }
    // The spelling most units carry is the one shown.
    const name = k ? [...g.names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0] : "";
    if (k) for (const u of g.units) { unitPhase[u.nawy_id] = name; named++; }
    return {
      key: k, name, count: g.units.length,
      minPrice: prices.length ? Math.min(...prices) : null, maxPrice: prices.length ? Math.max(...prices) : null,
      types: [...types.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    };
  }).sort((a, b) => (a.key === "" ? 1 : 0) - (b.key === "" ? 1 : 0) || natural.compare(a.name, b.name));
}

fs.writeFileSync(path.join(process.cwd(), "src/data/phases.json"), JSON.stringify({ at: new Date().toISOString(), projects, unit: unitPhase }));
console.log(`live units ${units.length} · in a named phase ${named} · projects with phases ${Object.keys(projects).length}`);
