"use client";

import React from "react";

interface QrisFabProps {
  onScanClick: () => void;
}

export const QrisFab: React.FC<QrisFabProps> = ({ onScanClick }) => {
  return (
    <>
      {/* Floating QRIS Scan Action Button (WF 5 & Mockup) */}
      <button
        type="button"
        onClick={onScanClick}
        aria-label="Buka pemindai QRIS"
        className="fixed right-6 sm:right-8 bottom-6 sm:bottom-7 z-40 w-16 h-16 rounded-[22px] border-4 border-[#f4ffef] bg-gradient-to-tr from-[#009339] via-[#70d34d] to-[#a4ed75] text-[#063c43] shadow-2xl shadow-[#009339]/40 hover:-translate-y-1 active:translate-y-0 hover:rotate-3 transition-all grid place-items-center cursor-pointer group"
      >
        <svg
          className="w-7 h-7 stroke-[2.2] group-hover:scale-110 transition-transform"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2v2h-2zM19 19h2v2h-2zM14 19h2v2h-2z" />
        </svg>
      </button>

      {/* QRIS Pill Label (persis MU 5: dark pill 'Scan QRIS') */}
      <div className="fixed right-24 sm:right-[104px] bottom-10 z-30 hidden sm:flex items-center px-3 py-2 rounded-[10px] bg-[#063c43] text-white text-[10px] font-extrabold shadow-lg shadow-[#022f3a]/25 pointer-events-none">
        Scan QRIS
      </div>
    </>
  );
};

export default QrisFab;
