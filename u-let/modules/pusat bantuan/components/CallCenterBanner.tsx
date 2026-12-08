"use client";

import React from "react";
import { Headphones, Info } from "lucide-react";

export const CallCenterBanner: React.FC = () => {
  return (
    <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#022f3a] via-[#06434d] to-[#0a5b58] text-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(2,47,58,0.16)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      {/* Right outline decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-16 h-56 w-56 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 -top-16 h-40 w-40 rounded-full border border-white/10"
      />

      <div className="relative z-10 max-w-[660px]">
        <span className="block text-[10.5px] font-extrabold tracking-[0.12em] uppercase text-[#7ed957] mb-1.5">
          SUPPORT INSIGHT · CALL CENTER
        </span>
        <h2 className="font-heading text-[20px] sm:text-[22px] font-extrabold text-white mb-2">
          Butuh bantuan secara langsung?
        </h2>
        <p className="text-[13.5px] leading-relaxed text-[#cce1dc] mb-3.5">
          Untuk kendala yang perlu dibahas lebih lanjut, tim call center U-LET
          dapat menjadi jalur pendampingan agar kamu mendapat bantuan yang
          tepat.
        </p>
        <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#b8f0a4]">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>Dukungan untuk kendala yang membutuhkan perhatian lebih</span>
        </div>
      </div>

      {/* Right Decorative Headset Visual */}
      <div className="relative z-10 shrink-0 self-start sm:self-center flex items-center justify-center w-24 h-24">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-white/15"
        />
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full border border-white/20"
        />
        <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7ed957] to-[#74d4d0] text-[#022f3a] shadow-md">
          <Headphones className="w-7 h-7" />
        </span>
      </div>
    </section>
  );
};
