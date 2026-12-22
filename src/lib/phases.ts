// A project's phases and each unit's phase, from src/data/phases.json
// (scripts/export-phases.mjs). Same split as the Inventory Desk's Phases tab.
import fs from "node:fs";
import path from "node:path";

export type Phase = {
  /** "" holds the units no source puts in a phase. */
  key: string;
  name: string;
  count: number;
  minPrice: number | null;
  maxPrice: number | null;
  types: { label: string; count: number }[];
};

type PhasesFile = { projects: Record<string, Phase[]>; unit: Record<string, string> };

const FILE = path.join(process.cwd(), "src/data/phases.json");
let cache: { at: number; data: PhasesFile } | null = null;

function load(): PhasesFile {
  const at = fs.existsSync(FILE) ? fs.statSync(FILE).mtimeMs : 0;
  if (!cache || cache.at !== at) {
    let data: PhasesFile = { projects: {}, unit: {} };
    try {
      data = JSON.parse(fs.readFileSync(FILE, "utf8"));
    } catch {
      // No file yet: no phases shown.
    }
    cache = { at, data };
  }
  return cache.data;
}

/** The project's phases in reading order, the unnamed group last. Empty when no source names one. */
export function getPhases(projectId: number): Phase[] {
  return load().projects[String(projectId)] ?? [];
}

/** The phase a unit sits in, as its source names it. */
export function getUnitPhase(unitId: number): string | null {
  return load().unit[String(unitId)] ?? null;
}

/** One spelling per phase: "Phase  1" and "PHASE 1" are the same. */
export function phaseKey(name: string | null | undefined): string {
  return (name ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}
