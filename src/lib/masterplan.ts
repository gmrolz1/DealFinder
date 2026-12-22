// Dots on a project's master plan picture. Two files in src/data:
//   masterplan-groups.json — live units per building zone (scripts/export-design-live.mjs)
//   masterplan-pins.json   — where each dot sits on the picture and which zones it
//                            counts; placed by a person (project page, ?pins=edit in dev).
import fs from "node:fs";
import path from "node:path";

export type PlanGroup = {
  key: string;
  label: string | null;
  count: number;
  buildings: number;
  minPrice: number | null;
  maxPrice: number | null;
  types: string[];
};
/** x and y are 0–1 across the picture. */
export type PlanPin = { x: number; y: number; label: string; groups: string[] };

const file = (name: string) => path.join(process.cwd(), "src/data", name);
const read = <T,>(name: string): Record<string, T> => {
  try {
    return JSON.parse(fs.readFileSync(file(name), "utf8"));
  } catch {
    return {};
  }
};

let groupsCache: { at: number; data: Record<string, PlanGroup[]> } | null = null;

export function getPlanGroups(projectId: number): PlanGroup[] {
  const f = file("masterplan-groups.json");
  const at = fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0;
  if (!groupsCache || groupsCache.at !== at) groupsCache = { at, data: read<PlanGroup[]>("masterplan-groups.json") };
  return groupsCache.data[String(projectId)] ?? [];
}

export function getPlanPins(projectId: number): PlanPin[] {
  return read<PlanPin[]>("masterplan-pins.json")[String(projectId)] ?? [];
}

export function savePlanPins(projectId: number, pins: PlanPin[]) {
  const all = read<PlanPin[]>("masterplan-pins.json");
  if (pins.length) all[String(projectId)] = pins;
  else delete all[String(projectId)];
  fs.writeFileSync(file("masterplan-pins.json"), JSON.stringify(all, null, 1) + "\n");
}
