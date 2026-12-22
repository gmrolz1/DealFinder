// The picture for an area tile: our own file in public/areas when there is
// one, otherwise the link stored with the area, otherwise a picture of its biggest project. Server only (reads the disk).

import fs from "node:fs";
import path from "node:path";
import { getCompoundsByArea, getCompoundGallery } from "@/lib/data";

/** The pictures to try for an area tile, best first. */
export function areaPictures(slug: string, remote: string | null, areaId?: number): string[] {
  const local = path.join(process.cwd(), "public", "areas", `${slug}.png`);
  if (fs.existsSync(local)) return [`/areas/${slug}.png`];
  const out = remote ? [remote] : [];
  if (areaId == null) return out;
  // No picture of the area itself: the first picture of each of its biggest projects.
  for (const c of getCompoundsByArea(areaId).slice(0, 8)) {
    const pic = getCompoundGallery(c.nawy_id, c.slug)[0];
    if (pic && !out.includes(pic)) out.push(pic);
    if (out.length >= 4) break;
  }
  return out;
}

export function areaPicture(slug: string, remote: string | null, areaId?: number): string | null {
  return areaPictures(slug, remote, areaId)[0] ?? null;
}
