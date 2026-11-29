"use client";

import React from "react";

interface NewsInsightSectionProps {
  onViewAll: () => void;
}

export const NewsInsightSection: React.FC<NewsInsightSectionProps> = ({ onViewAll }) => {
  return (
    <section className="my-6">
      {/* Header (WF 5: Section 4 Overview News & Insight) */}
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-base font-bold text-[#022f3a] font-display">News &amp; Insight</h2>
          <p className="text-xs text-[#71858a]">Wawasan finansial dan kabar pilihan untukmu.</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-[#009339] hover:underline cursor-pointer"
        >
          Lihat semua →
        </button>
      </div>

      {/* News Grid (WF 5: Top 1 di paling atas, Top 2 & 3 di bawahnya sejajar) */}
      <div className="space-y-3">
        {/* Top 1 Featured Card */}
        <article className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-[#0a5a54] to-[#0b7770] text-white shadow-md group hover:shadow-lg transition-all cursor-pointer">
          <div className="absolute right-0 top-0 w-52 h-52 rounded-full border border-white/15 pointer-events-none -mr-10 -mt-10" />
          <div className="relative z-10 max-w-xl">
            <span className="inline-block text-[9px] font-black tracking-widest uppercase text-[#b7ee9b] bg-white/10 px-2 py-0.5 rounded-md mb-2">
              U-LET INSIGHT · FEATURED
            </span>
            <h3 className="text-lg sm:text-xl font-bold font-display leading-tight mb-2 group-hover:text-[#cbf6b2] transition-colors">
              Saldo tersebar di banyak aplikasi? Kenali cara melihat likuiditas secara utuh.
            </h3>
            <small className="text-xs text-[#cae2d8]">Money management · 4 menit baca</small>
          </div>
        </article>

        {/* Top 2 & Top 3 Sejajar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Top 2 */}
          <article className="p-4 sm:p-5 rounded-2xl bg-white border border-[#e1eae1] shadow-xs hover:border-[#b9dcb0] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between">
            <div>
              <span className="inline-block text-[9px] font-black uppercase tracking-wider text-[#1e783a] bg-[#e1f6d8] px-2 py-0.5 rounded-md mb-2">
                SMART HABIT
              </span>
              <h4 className="text-sm font-bold text-[#022f3a] font-display leading-snug mb-2">
                Merancang anggaran bulanan yang realistis
              </h4>
            </div>
            <small className="text-[10px] text-[#869698]">Financial wellness · 3 menit</small>
          </article>

          {/* Top 3 */}
          <article className="p-4 sm:p-5 rounded-2xl bg-white border border-[#e1eae1] shadow-xs hover:border-[#b9dcb0] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between">
            <div>
              <span className="inline-block text-[9px] font-black uppercase tracking-wider text-[#286674] bg-[#e1eff0] px-2 py-0.5 rounded-md mb-2">
                CASHLESS LIFE
              </span>
              <h4 className="text-sm font-bold text-[#022f3a] font-display leading-snug mb-2">
                Kenali promo sebelum memilih sumber pembayaran
              </h4>
            </div>
            <small className="text-[10px] text-[#869698]">Payment tips · 2 menit</small>
          </article>
        </div>
      </div>
    </section>
  );
};

export default NewsInsightSection;
