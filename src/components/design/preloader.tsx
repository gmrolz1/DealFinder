"use client";

// Site preloader (the root layout shows it on every page): the logo's two pieces slide in from the right and left
// and close the square between them, the slogan lands, then the pieces spin
// and the square (the "gate") opens onto the real page underneath.
//
// It plays once per visit: when the gate has opened it removes itself and
// leaves a mark in sessionStorage, and a small script in the root layout hides
// it before paint on later page loads of the same visit.
// The white around the gate is one box-shadow, so opening the gate is a
// single transform. Reduced-motion users never see it (CSS hides it).

import { useState } from "react";
import { t, type Locale } from "@/lib/i18n";

const TOP = "78,0 190,0 190,50 176,64 112,117 112,64 2,64";
const BOTTOM = "77,64 77,117 186,117 110,180 0,180 0,128 12,117";

export function Preloader({ locale }: { locale: Locale }) {
  const [done, setDone] = useState(false);
  if (done) return null;

  return (
    <div
      className="eg-pre fixed inset-0 z-[2000] flex flex-col items-center justify-center gap-[52px] overflow-hidden px-6"
      dir="ltr"
      aria-hidden="true"
    >
      <style>{`
        @keyframes egp-right { 0% { transform: translateX(150px); opacity: 0 } 6% { opacity: 1 } 24%, 36% { transform: translateX(-20.4px) } 50%, 100% { transform: none; opacity: 1 } }
        @keyframes egp-left { 0% { transform: translateX(-150px); opacity: 0 } 6% { opacity: 1 } 24%, 36% { transform: translateX(20.4px) } 50%, 100% { transform: none; opacity: 1 } }
        @keyframes egp-wl { 0%, 8% { transform: translateX(-110px); opacity: 0 } 24%, 100% { transform: none; opacity: 1 } }
        @keyframes egp-wr { 0%, 8% { transform: translateX(110px); opacity: 0 } 24%, 100% { transform: none; opacity: 1 } }
        @keyframes egp-door { 0%, 46% { clip-path: inset(0 50% 0 50%) } 60%, 100% { clip-path: inset(0 0 0 0) } }
        @keyframes egp-words { 0%, 66% { opacity: 1 } 72%, 100% { opacity: 0 } }
        @keyframes egp-spin { 0%, 68% { transform: none } 100% { transform: rotate(540deg) scale(110) } }
        @keyframes egp-gate { 0%, 67% { transform: translate(-50%, -50%) scale(1); background: #fff } 68% { transform: translate(-50%, -50%) scale(1); background: transparent } 100% { transform: translate(-50%, -50%) scale(110); background: transparent } }
        .eg-pre .egp-pt { animation: egp-right 3.2s cubic-bezier(.3,.7,.3,1) both }
        .eg-pre .egp-pb { animation: egp-left 3.2s cubic-bezier(.3,.7,.3,1) both }
        .eg-pre .egp-wl { animation: egp-wl 3.2s cubic-bezier(.2,.8,.2,1) both }
        .eg-pre .egp-wr { animation: egp-wr 3.2s cubic-bezier(.2,.8,.2,1) both }
        .eg-pre .egp-door { animation: egp-door 3.2s cubic-bezier(.2,.8,.2,1) both }
        .eg-pre .egp-words { animation: egp-words 3.2s ease-out both }
        .eg-pre .egp-mark { animation: egp-spin 3.2s cubic-bezier(.8,0,1,.7) both }
        .eg-pre .egp-gate { animation: egp-gate 3.2s cubic-bezier(.8,0,1,.7) both }
        @media (prefers-reduced-motion: reduce) { .eg-pre { display: none } }
        html[data-pre="seen"] .eg-pre { display: none }
      `}</style>

      <div className="relative h-[216px] w-[228px]">
        <span
          className="egp-gate absolute left-1/2 top-1/2 h-[62px] w-[41px]"
          style={{ boxShadow: "0 0 0 300vmax #fff" }}
          onAnimationEnd={() => {
            try {
              sessionStorage.setItem("df_pre", "1");
            } catch {}
            setDone(true);
          }}
        />
        <div className="egp-mark absolute inset-0">
          <svg viewBox="0 0 190 180" className="egp-pt absolute inset-0 h-full w-full overflow-visible">
            <polygon points={TOP} fill="#000" />
          </svg>
          <svg viewBox="0 0 190 180" className="egp-pb absolute inset-0 h-full w-full overflow-visible">
            <polygon points={BOTTOM} fill="#000" />
          </svg>
        </div>
      </div>

      <p className="egp-words relative flex h-[110px] flex-col items-center gap-1 text-center text-[34px] font-black leading-[53px] tracking-tight text-black sm:text-[48px]">
        <span className="flex justify-center gap-[0.26em] whitespace-nowrap">
          <span className="egp-wl inline-block">{t("design.pre.a", locale)}</span>
          <span className="egp-wr inline-block">{t("design.pre.b", locale)}</span>
        </span>
        <span className="egp-door inline-block whitespace-nowrap text-[#474747]">
          {t("design.pre.c", locale)}
        </span>
      </p>
    </div>
  );
}
