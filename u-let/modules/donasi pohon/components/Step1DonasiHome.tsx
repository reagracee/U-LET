"use client";

import React from "react";
import { History, Sprout } from "lucide-react";

interface Step1DonasiHomeProps {
  onStartDonation: () => void;
  onOpenHistory: () => void;
}

export const Step1DonasiHome: React.FC<Step1DonasiHomeProps> = ({
  onStartDonation,
  onOpenHistory,
}) => {
  return (
    <div className="max-w-[740px] mx-auto py-4 sm:py-8 animate-fadeIn">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <button
          type="button"
          onClick={onStartDonation}
          className="group text-left rounded-[22px] border border-[#dce8de] bg-white p-7 shadow-[0_8px_24px_rgba(2,47,58,0.04)] transition-all hover:border-[#7ed957] hover:bg-[#f7fcf6] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,147,57,0.09)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009339]"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] mb-5 transition-colors group-hover:bg-[#7ed957] group-hover:text-[#022f3a]">
            <Sprout className="w-6 h-6" />
          </span>
          <h2 className="font-heading text-[21px] font-bold text-[#022f3a] mb-2">
            Buat Donasi
          </h2>
          <p className="text-[14px] leading-relaxed text-[#5c7579]">
            Pilih tujuan penghijauan, tentukan nominal, lalu lanjutkan
            pembayaran dari satu sumber dana.
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="group text-left rounded-[22px] border border-[#dce8de] bg-white p-7 shadow-[0_8px_24px_rgba(2,47,58,0.04)] transition-all hover:border-[#7ed957] hover:bg-[#f7fcf6] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,147,57,0.09)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009339]"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] mb-5 transition-colors group-hover:bg-[#7ed957] group-hover:text-[#022f3a]">
            <History className="w-6 h-6" />
          </span>
          <h2 className="font-heading text-[21px] font-bold text-[#022f3a] mb-2">
            Riwayat Donasi
          </h2>
          <p className="text-[14px] leading-relaxed text-[#5c7579]">
            Lihat total kontribusi, rincian transaksi, dan status penyaluran
            donasi.
          </p>
        </button>
      </div>
    </div>
  );
};
