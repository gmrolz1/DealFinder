"use client";

// "Last updated 2 days ago · 9 Dec 2026". The age is worked out in the
// visitor's browser, so a page built days ago still tells the truth.

import { useSyncExternalStore } from "react";
import { t, tpl, type Locale } from "@/lib/i18n";

const noSubscribe = () => () => {};

export function UpdatedAgo({ iso, locale }: { iso: string; locale: Locale }) {
  // null on the server and during hydration, the real age after it.
  const days = useSyncExternalStore(
    noSubscribe,
    () => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)),
    () => null,
  );
  const date = new Date(iso).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  });
  const ago =
    days == null
      ? null
      : days === 0
        ? t("home.today", locale)
        : days === 1
          ? t("home.yesterday", locale)
          : tpl("home.daysAgo.tpl", locale, { n: days });

  return (
    <span className="inline-flex h-[38px] items-center gap-2.5 rounded-full border border-[#19C37D]/45 bg-[#19C37D]/15 px-4 text-[13px] font-bold text-[#19C37D]">
      <span className="df-pulse h-[9px] w-[9px] rounded-full bg-[#19C37D]" />
      {t("home.lastUpdated", locale)}
      {ago ? ` ${ago}` : ""}
      <span className="font-medium text-[#C9C9C6]">· {date}</span>
    </span>
  );
}
