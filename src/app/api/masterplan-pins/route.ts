// POST /api/masterplan-pins — saves the dots a person placed on a project's
// master plan into src/data/masterplan-pins.json. Local development only: the
// file is part of the repo, so a change ships with the next commit.

import { NextResponse } from "next/server";
import { savePlanPins, type PlanPin } from "@/lib/masterplan";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "local only" }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { projectId?: unknown; pins?: unknown } | null;
  const id = Number(body?.projectId);
  if (!Number.isInteger(id) || id <= 0 || !Array.isArray(body?.pins)) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const pins: PlanPin[] = [];
  for (const p of body.pins as Record<string, unknown>[]) {
    const x = Number(p?.x);
    const y = Number(p?.y);
    if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1) || !Array.isArray(p.groups)) continue;
    pins.push({
      x: Math.round(x * 10000) / 10000,
      y: Math.round(y * 10000) / 10000,
      label: String(p.label ?? "").slice(0, 80),
      groups: (p.groups as unknown[]).map(String).slice(0, 200),
    });
  }
  savePlanPins(id, pins);
  return NextResponse.json({ ok: true, pins: pins.length });
}
