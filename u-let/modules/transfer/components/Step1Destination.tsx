"use client";

import React from "react";
import { TransferDestinationType } from "../types";

interface Step1DestinationProps {
  onSelectDestination: (type: TransferDestinationType) => void;
}

export const Step1Destination: React.FC<Step1DestinationProps> = ({
  onSelectDestination,
}) => {
  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="dest-grid grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-1">
        {/* Card 1: Transfer Bank (WF 9) */}
        <button
          type="button"
          onClick={() => onSelectDestination("BANK")}
          className="dest-card min-h-[156px] p-5 rounded-2xl border border-[#dfe9e2] hover:border-[#b7d9ae] bg-white hover:bg-[#fafdf9] text-left flex flex-col justify-between transition-all group shadow-sm hover:shadow-md cursor-pointer relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#eff8e9] text-[#267a3f] border border-[#e0f0d9] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v4M12 14v4M16 14v4" />
            </svg>
          </div>

          <div className="my-2">
            <span className="dest-name block font-heading font-extrabold text-base text-[#022f3a] mb-1">
              Transfer Bank
            </span>
            <span className="dest-desc block text-xs text-[#6e8588] leading-relaxed">
              Kirim dana ke rekening bank tujuan.
            </span>
          </div>

          <div className="flex items-center text-xs font-bold text-[#009339] gap-1 group-hover:gap-2 transition-all">
            <span>Pilih Bank</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </button>

        {/* Card 2: Transfer E-Wallet (WF 9) */}
        <button
          type="button"
          onClick={() => onSelectDestination("EWALLET")}
          className="dest-card min-h-[156px] p-5 rounded-2xl border border-[#dfe9e2] hover:border-[#86ca71] bg-white hover:bg-[#fafdf9] text-left flex flex-col justify-between transition-all group shadow-sm hover:shadow-md cursor-pointer relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#eaf5f7] text-[#28788a] border border-[#d8ebef] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
          </div>

          <div className="my-2">
            <span className="dest-name block font-heading font-extrabold text-base text-[#022f3a] mb-1">
              Transfer E-Wallet
            </span>
            <span className="dest-desc block text-xs text-[#6e8588] leading-relaxed">
              Kirim dana ke nomor telepon tujuan.
            </span>
          </div>

          <div className="flex items-center text-xs font-bold text-[#009339] gap-1 group-hover:gap-2 transition-all">
            <span>Pilih E-Wallet</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </button>

        {/* Card 3: Antar U-LET (WF 9) */}
        <button
          type="button"
          onClick={() => onSelectDestination("ULET")}
          className="dest-card min-h-[156px] p-5 rounded-2xl border border-[#dfe9e2] hover:border-[#7ed957] bg-white hover:bg-[#fafdf9] text-left flex flex-col justify-between transition-all group shadow-sm hover:shadow-md cursor-pointer relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#eaf5ef] text-[#208355] border border-[#d9ecdf] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <div className="w-7 h-7 rounded-lg bg-[#7ed957] text-[#022f3a] flex items-center justify-center font-black font-heading text-xs">
              U
            </div>
          </div>

          <div className="my-2">
            <span className="dest-name block font-heading font-extrabold text-base text-[#022f3a] mb-1">
              Antar U-LET
            </span>
            <span className="dest-desc block text-xs text-[#6e8588] leading-relaxed">
              Kirim saldo ke sesama pengguna U-LET.
            </span>
          </div>

          <div className="flex items-center text-xs font-bold text-[#009339] gap-1 group-hover:gap-2 transition-all">
            <span>Sesama U-LET</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </button>
      </div>

      <div className="info-note flex gap-2.5 items-start p-3.5 bg-[#f6faf5] border border-[#e5eee3] rounded-xl text-xs text-[#637b76] mt-4">
        <svg className="w-4 h-4 text-[#589b5d] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <span>
          Semua transaksi transfer dilindungi enkripsi SNAP BI berstandar Bank Indonesia dengan otentikasi PIN 6-digit.
        </span>
      </div>
    </div>
  );
};
