"use client";

import React from "react";

interface FaqHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
}

export const FaqHero: React.FC<FaqHeroProps> = ({
  searchQuery,
  onSearchChange,
  onClearSearch,
}) => {
  return (
    <section
      aria-labelledby="faqHeroTitle"
      className="relative isolate overflow-hidden min-h-[224px] rounded-[23px] p-6 sm:p-8 md:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-white bg-gradient-to-r from-[#063b43] via-[#07534f] to-[#0b7653] shadow-[0_18px_38px_rgba(2,47,58,0.12)] mb-8"
    >
      {/* Texture Background */}
      <div
        className="absolute inset-0 -z-10 opacity-12 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 0.65px, transparent 0.65px)",
          backgroundSize: "14px 14px",
        }}
      />
      {/* Decorative concentric rings */}
      <div className="absolute -z-10 w-[370px] h-[370px] right-28 -top-64 border border-white/10 rounded-full shadow-[0_0_0_28px_rgba(255,255,255,0.025),0_0_0_57px_rgba(255,255,255,0.018)] pointer-events-none hidden md:block" />

      {/* Copy & Search */}
      <div className="relative z-10 max-w-2xl flex-1 w-full">
        <div className="inline-flex items-center gap-2 text-[#c6eac0] text-[10px] font-extrabold tracking-[0.17em] uppercase mb-3">
          <span className="w-2 h-2 rounded-full bg-[#7ed957] shadow-[0_0_0_4px_rgba(126,217,87,0.2)]" />
          U-LET HELP CENTER
        </div>

        <h1
          id="faqHeroTitle"
          className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight tracking-tight text-white mb-2"
        >
          Ada yang ingin kamu ketahui?
        </h1>

        <p className="text-xs sm:text-sm text-[#c5ddd5] leading-relaxed mb-5 max-w-xl">
          Temukan jawaban dari pertanyaan yang tersedia, atau cari topik yang
          sedang kamu butuhkan.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-xl w-full">
          <label
            htmlFor="faqSearch"
            className="h-12 w-full px-3.5 flex items-center gap-3 rounded-xl bg-white text-[#55716f] shadow-[0_8px_20px_rgba(0,0,0,0.12)] border border-white/70 focus-within:ring-2 focus-within:ring-[#7ed957] transition-all"
          >
            <svg
              className="w-5 h-5 text-[#72908a] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              id="faqSearch"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari pertanyaan..."
              autoComplete="off"
              className="h-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm text-[#022f3a] placeholder-[#9aa9a3]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Bersihkan pencarian"
                className="w-5 h-5 rounded-full bg-[#edf2ed] hover:bg-[#dce8de] text-[#55716f] flex items-center justify-center text-xs transition-colors"
              >
                ✕
              </button>
            )}
          </label>
        </div>

        {/* Hero Features Checkmarks */}
        <div className="flex flex-wrap items-center gap-4 mt-3 text-[10px] text-[#a8c9bd]">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#7ed957]/20 flex items-center justify-center text-[8px] text-[#c9f0bb] font-bold">
              ✓
            </span>
            Panduan lengkap fitur U-LET
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#7ed957]/20 flex items-center justify-center text-[8px] text-[#c9f0bb] font-bold">
              ✓
            </span>
            Tersedia untuk semua kategori layanan
          </span>
        </div>
      </div>

      {/* Decorative Art Right */}
      <div
        aria-hidden="true"
        className="relative w-48 h-36 shrink-0 hidden lg:grid place-items-center self-center"
      >
        <div className="absolute border border-white/20 rounded-full w-32 h-32" />
        <div className="absolute border border-white/15 border-dashed rounded-full w-44 h-44 opacity-70" />
        {/* Back green bubble with ? */}
        <div className="absolute right-5 top-2 w-16 h-16 rounded-2xl bg-[#7ed957] text-[#073b43] font-display font-black text-3xl grid place-items-center shadow-lg rotate-12">
          ?
        </div>
        {/* Front white bubble with icon */}
        <div className="absolute left-6 bottom-2 w-20 h-20 rounded-2xl bg-white text-[#08734f] border-4 border-white/30 grid place-items-center shadow-xl -rotate-6">
          <svg
            className="w-10 h-10 text-[#009339]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9a2.5 2.5 0 0 1 4.5 1.5c-.7 1-2.2 1.4-2.2 3" />
            <path d="M12 17h.01" />
          </svg>
        </div>
        <span className="absolute left-3 top-3 text-[#d5f5b8] text-lg font-black">
          ✳
        </span>
        <span className="absolute right-2 bottom-6 text-[#d5f5b8] text-sm">
          ✦
        </span>
        <div className="absolute -right-3 -bottom-1 text-right text-[#d6eadf]">
          <strong className="font-display font-extrabold text-[10px] tracking-wider block">
            FAQ
          </strong>
          <small className="text-[8px] text-[#a9c9bd] block">
            Pusat Bantuan Mandiri
          </small>
        </div>
      </div>
    </section>
  );
};
