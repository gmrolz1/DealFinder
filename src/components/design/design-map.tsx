"use client";

// Nawy-style map for /design: one dot per project, plus an area label with
// its project count at the middle of each area's projects. Dots drop in when
// the map loads. Clicking a dot calls onSelect(projectId).
// Raw Leaflet + OpenStreetMap tiles, the same setup as components/map.

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type DesignPoint = {
  id: number;
  lat: number;
  lng: number;
  name: string;
  area: string | null;
  price: string;
};

export function DesignMap({
  points,
  onSelect,
  rtl,
}: {
  points: DesignPoint[];
  onSelect: (id: number) => void;
  rtl: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const selectRef = useRef(onSelect);
  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled) return;
      const map = L.map(el, { center: [30.05, 31.4], zoom: 8, scrollWheelZoom: true });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      const dots = L.featureGroup();
      points.forEach((p, i) => {
        const icon = L.divIcon({
          className: "dd-marker",
          html: `<span class="dd-dot" style="animation-delay:${Math.min(i, 60) * 15}ms"></span>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        L.marker([p.lat, p.lng], { icon, title: p.name })
          .bindTooltip(
            `<div dir="${rtl ? "rtl" : "ltr"}"><b>${esc(p.name)}</b><br/>${esc(p.area ?? "")}<br/>${esc(p.price)}</div>`,
            { direction: "top", offset: [0, -8] }
          )
          .on("click", () => selectRef.current(p.id))
          .addTo(dots);
      });
      dots.addTo(map);

      // Area labels: centre of each area's projects, with the project count.
      const byArea = new Map<string, { lat: number; lng: number; n: number }>();
      for (const p of points) {
        if (!p.area) continue;
        const a = byArea.get(p.area) ?? { lat: 0, lng: 0, n: 0 };
        a.lat += p.lat;
        a.lng += p.lng;
        a.n += 1;
        byArea.set(p.area, a);
      }
      const areaList = [...byArea.entries()]
        .filter(([, a]) => a.n >= 3)
        .map(([name, a]) => ({ name, n: a.n, at: L.latLng(a.lat / a.n, a.lng / a.n) }))
        .sort((x, y) => y.n - x.n);
      const labels = L.layerGroup().addTo(map);
      // Biggest areas first; skip a label that would overlap one already
      // placed at the current zoom (Nawy shows one label per cluster too).
      const syncLabels = () => {
        labels.clearLayers();
        if (map.getZoom() > 11) return;
        const placed: { x: number; y: number; w: number }[] = [];
        for (const a of areaList) {
          const pt = map.latLngToContainerPoint(a.at);
          const w = (a.name.length + 5) * 7;
          const hit = placed.some((q) => Math.abs(q.x - pt.x) < (q.w + w) / 2 + 6 && Math.abs(q.y - pt.y) < 26);
          if (hit) continue;
          placed.push({ x: pt.x, y: pt.y, w });
          L.marker(a.at, {
            interactive: false,
            icon: L.divIcon({
              className: "dd-area",
              html: `<span>${esc(a.name)} (${a.n})</span>`,
              iconSize: [0, 0],
            }),
          }).addTo(labels);
        }
      };
      map.on("moveend", syncLabels);
      syncLabels();

      const b = dots.getBounds();
      if (b.isValid()) map.fitBounds(b, { padding: [30, 30], maxZoom: 11 });
      syncLabels();
      cleanup = () => map.remove();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [points, rtl]);

  return (
    <div className="relative">
      <div ref={ref} className="isolate z-0 h-[620px] w-full overflow-hidden rounded-[14px] border border-[#E3E3E0] bg-[#E3E3E0]" />
      <style>{`
        .leaflet-container img.leaflet-tile,
        .leaflet-container .leaflet-pane img { max-width: none !important; width: auto !important; height: auto !important; }
        .leaflet-container { font-family: var(--font-sans), system-ui, sans-serif; }
        .dd-marker { background: transparent; border: 0; }
        .dd-dot { display:block; width:14px; height:14px; border-radius:50%; background:#0B7A4B; border:2px solid #fff;
          box-shadow:0 0 0 1px rgba(11,122,75,.5); opacity:0; animation: dd-drop .45s ease forwards; transition: transform .15s; }
        .dd-marker:hover .dd-dot { transform: scale(1.4); }
        @keyframes dd-drop { 0% { opacity:0; transform: translateY(-14px) } 70% { transform: translateY(2px) } 100% { opacity:1; transform:none } }
        .dd-area { direction: ltr; }
        .dd-area span { position:absolute; left:0; top:0; transform: translate(-50%, -150%); white-space:nowrap; background:rgba(20,20,20,.82); color:#fff; border-radius:999px; backdrop-filter: blur(8px);
          font-size:11px; font-weight:700; padding:4px 11px; animation: dd-fade .5s ease; }
        @keyframes dd-fade { from { opacity:0 } to { opacity:1 } }
        .leaflet-tooltip { border-radius:12px; border:1px solid #E3E3E0; font-size:12px; padding:8px 10px; }
        .leaflet-control-zoom a { color:#141414 !important; }
      `}</style>
    </div>
  );
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
