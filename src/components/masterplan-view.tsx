"use client";

// A project's master plan picture with live dots on it. Drag to move, + / −
// to zoom, tap a dot for what is available there. With `edit` (local
// development only) a click on the picture places a new dot and "Save dots"
// writes them to src/data/masterplan-pins.json.

import { useRef, useState } from "react";
import type { PlanGroup, PlanPin } from "@/lib/masterplan";
import { t, tpl, type Locale } from "@/lib/i18n";
import { fmt, priceRange } from "@/components/design/format";

const BTN =
  "grid h-10 w-10 place-items-center rounded-full border border-[#E3E3E0] bg-white/90 text-[18px] font-black text-[#141414] shadow-[0_4px_14px_rgba(20,20,20,0.10)] backdrop-blur transition hover:bg-white";

export function MasterplanView({
  projectId,
  src,
  groups,
  pins: initialPins,
  locale,
  edit = false,
}: {
  projectId: number;
  src: string;
  groups: PlanGroup[];
  pins: PlanPin[];
  locale: Locale;
  edit?: boolean;
}) {
  const [pins, setPins] = useState(initialPins);
  const [view, setView] = useState({ z: 1, x: 0, y: 0 });
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState<PlanPin | null>(null);
  const [saved, setSaved] = useState<"" | "ok" | "fail">("");
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const plan = useRef<HTMLDivElement>(null);

  const byKey = new Map(groups.map((g) => [g.key, g]));
  const groupName = (g: PlanGroup) => g.label ?? t("mp.edit.other", locale);
  const sum = (pin: PlanPin) => {
    const gs = pin.groups.map((k) => byKey.get(k)).filter((g): g is PlanGroup => Boolean(g));
    const prices = gs.flatMap((g) => [g.minPrice, g.maxPrice]).filter((p): p is number => p != null);
    return {
      count: gs.reduce((n, g) => n + g.count, 0),
      buildings: gs.reduce((n, g) => n + g.buildings, 0),
      min: prices.length ? Math.min(...prices) : null,
      max: prices.length ? Math.max(...prices) : null,
      types: [...new Set(gs.flatMap((g) => g.types))],
    };
  };
  const zoom = (by: number) => setView((v) => ({ ...v, z: Math.min(5, Math.max(1, +(v.z * by).toFixed(2))) }));
  const usedKeys = new Set(pins.flatMap((p) => p.groups));

  const save = async (next: PlanPin[]) => {
    setSaved("");
    const res = await fetch("/api/masterplan-pins", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ projectId, pins: next }),
    }).catch(() => null);
    setSaved(res?.ok ? "ok" : "fail");
  };

  const active = open != null ? pins[open] : null;
  const info = active ? sum(active) : null;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative grid touch-none select-none place-items-center overflow-hidden rounded-[14px] border border-[#E3E3E0] bg-[#F5F5F3]"
        style={{ cursor: dragging ? "grabbing" : edit ? "crosshair" : "grab" }}
        onPointerDown={(e) => {
          drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.px;
          const dy = e.clientY - d.py;
          if (!d.moved && Math.abs(dx) + Math.abs(dy) > 5) {
            d.moved = true;
            setDragging(true);
          }
          if (d.moved) setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          setDragging(false);
          if (!d || d.moved) return;
          if (edit && plan.current) {
            const r = plan.current.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            if (x >= 0 && x <= 1 && y >= 0 && y <= 1) setDraft({ x, y, label: "", groups: [] });
          } else setOpen(null);
        }}
      >
        <div
          ref={plan}
          className="relative"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`, transition: dragging ? "none" : "transform .2s ease" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" draggable={false} className="block max-h-[640px] w-auto max-w-full" />
          {[...pins, ...(draft ? [draft] : [])].map((pin, i) => {
            const isDraft = i === pins.length;
            const n = isDraft ? 0 : sum(pin).count;
            return (
              <button
                key={i}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => !isDraft && setOpen(open === i ? null : i)}
                className="absolute flex items-center"
                style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%`, transform: `translate(-50%, -50%) scale(${1 / view.z})` }}
                aria-label={pin.label}
              >
                <span
                  className={`flex h-9 min-w-9 items-center justify-center rounded-full border-2 border-white px-2 text-[12px] font-black text-white shadow-[0_4px_14px_rgba(20,20,20,0.35)] ${
                    isDraft ? "bg-[#141414]" : n > 0 ? "df-pulse bg-[#0B7A4B]" : "bg-[#6B6B6B]"
                  } ${open === i ? "ring-4 ring-[#19C37D]/40" : ""}`}
                >
                  {isDraft ? "+" : fmt(n)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="absolute end-3 top-3 flex flex-col gap-2" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" className={BTN} onClick={() => zoom(1.5)} aria-label={t("mp.zoomIn", locale)}>+</button>
          <button type="button" className={BTN} onClick={() => zoom(1 / 1.5)} aria-label={t("mp.zoomOut", locale)}>−</button>
          {(view.z !== 1 || view.x !== 0 || view.y !== 0) && (
            <button type="button" className={`${BTN} text-[11px]`} onClick={() => setView({ z: 1, x: 0, y: 0 })} aria-label={t("mp.reset", locale)}>
              1:1
            </button>
          )}
        </div>

        {active && info && (
          <div
            className="absolute bottom-3 start-3 w-[min(320px,calc(100%-24px))] rounded-[18px] border border-white/70 bg-white/90 p-4 shadow-[0_10px_40px_rgba(20,20,20,0.18)] backdrop-blur-xl"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[18px] font-black tracking-[-0.02em]">{active.label}</p>
              <button type="button" onClick={() => setOpen(null)} className="text-[18px] leading-none text-[#6B6B6B]" aria-label={t("mp.close", locale)}>
                ×
              </button>
            </div>
            {info.count > 0 ? (
              <>
                <p className="mt-2 flex items-center gap-2 text-[14px] font-bold text-[#0B7A4B]">
                  <span className="h-2 w-2 rounded-full bg-[#19C37D]" />
                  {tpl("home.liveUnits.tpl", locale, { n: fmt(info.count) })}
                  {info.buildings > 0 && (
                    <span className="font-semibold text-[#6B6B6B]">· {tpl("mp.buildings.tpl", locale, { n: fmt(info.buildings) })}</span>
                  )}
                </p>
                <p className="mt-1 text-[16px] font-black">{priceRange(info.min, info.max)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {info.types.slice(0, 5).map((ty) => (
                    <span key={ty} className="rounded-full border border-[#E3E3E0] bg-[#F5F5F3] px-2.5 py-1 text-[12px] font-semibold">
                      {ty}
                    </span>
                  ))}
                </div>
                <a href="#units" className="mt-3 inline-flex rounded-full bg-[#141414] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#333]">
                  {t("mp.seeUnits", locale)}
                </a>
              </>
            ) : (
              <p className="mt-2 text-[14px] text-[#6B6B6B]">{t("mp.none", locale)}</p>
            )}
          </div>
        )}
      </div>

      {!edit && pins.length > 0 && <p className="text-[13px] text-[#6B6B6B]">{t("mp.hint", locale)}</p>}

      {edit && (
        <div className="rounded-[14px] border border-dashed border-[#141414] bg-white p-4 text-[13px]">
          <p className="text-[15px] font-black">{t("mp.edit.title", locale)}</p>
          <p className="mt-1 text-[#6B6B6B]">{t("mp.edit.click", locale)}</p>

          {draft && (
            <div className="mt-3 rounded-[12px] bg-[#F5F5F3] p-3">
              <input
                value={draft.label}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                placeholder={t("mp.edit.label", locale)}
                className="h-10 w-full rounded-full border border-[#E3E3E0] bg-white px-4 outline-none focus:border-[#141414]"
              />
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {groups.map((g) => (
                  <label key={g.key} className="flex cursor-pointer items-center gap-2 rounded-[10px] bg-white px-3 py-2">
                    <input
                      type="checkbox"
                      checked={draft.groups.includes(g.key)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          groups: e.target.checked ? [...draft.groups, g.key] : draft.groups.filter((k) => k !== g.key),
                        })
                      }
                    />
                    <span className="min-w-0 flex-1 truncate font-bold">{groupName(g)}</span>
                    <span className="text-[#6B6B6B]">
                      {fmt(g.count)} · {g.types.slice(0, 2).join(", ")}
                      {usedKeys.has(g.key) ? ` · ${t("mp.edit.used", locale)}` : ""}
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={!draft.label.trim() || draft.groups.length === 0}
                  onClick={() => {
                    setPins([...pins, { ...draft, label: draft.label.trim() }]);
                    setDraft(null);
                    setSaved("");
                  }}
                  className="rounded-full bg-[#141414] px-5 py-2 font-bold text-white disabled:opacity-40"
                >
                  {t("mp.edit.add", locale)}
                </button>
                <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-[#E3E3E0] px-5 py-2 font-bold">
                  {t("mp.edit.cancel", locale)}
                </button>
              </div>
            </div>
          )}

          {pins.length > 0 && (
            <ul className="mt-3 divide-y divide-[#E3E3E0]">
              {pins.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    <b>{p.label}</b> · {tpl("home.liveUnits.tpl", locale, { n: fmt(sum(p).count) })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPins(pins.filter((_, j) => j !== i));
                      setOpen(null);
                      setSaved("");
                    }}
                    className="font-bold text-[#6B6B6B] hover:text-[#141414]"
                  >
                    {t("mp.edit.remove", locale)}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={() => save(pins)} className="rounded-full bg-[#0B7A4B] px-5 py-2 font-bold text-white">
              {t("mp.edit.save", locale)}
            </button>
            {saved && (
              <span className={`font-bold ${saved === "ok" ? "text-[#0B7A4B]" : "text-[#141414]"}`}>
                {t(saved === "ok" ? "mp.edit.saved" : "mp.edit.failed", locale)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
