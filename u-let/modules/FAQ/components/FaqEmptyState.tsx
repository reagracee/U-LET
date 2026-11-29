"use client";

import React from "react";

interface FaqEmptyStateProps {
  onReset: () => void;
}

export const FaqEmptyState: React.FC<FaqEmptyStateProps> = ({ onReset }) => {
  return (
    <div className="py-12 px-6 text-center border-2 border-dashed border-[#cbdccf] rounded-2xl bg-white/60 my-6 max-w-2xl mx-auto">
      <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#edf5ed] text-[#78958a] flex items-center justify-center">
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
          <path d="m8 8 6 6m0-6-6 6" />
        </svg>
      </div>

      <strong className="block font-display font-extrabold text-base text-[#022f3a] mb-1">
        Belum ada pertanyaan yang cocok
      </strong>

      <p className="text-xs text-[#71858a] mb-5">
        Coba kata kunci lain atau pilih kategori berbeda untuk menemukan informasi yang kamu butuhkan.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[#7ed957] hover:bg-[#68c642] text-[#022f3a] text-xs font-bold transition-all shadow-sm"
      >
        <span>Tampilkan semua pertanyaan</span>
        <span>→</span>
      </button>
    </div>
  );
};
