"use client";

import React from "react";

interface KycReminderStripProps {
  statusKyc: boolean;
  onVerifyClick: () => void;
}

export const KycReminderStrip: React.FC<KycReminderStripProps> = ({
  statusKyc,
  onVerifyClick,
}) => {
  // AC-06, BR-02: Muncul hanya apabila akun belum terverifikasi e-KYC
  if (statusKyc) return null;

  return (
    <div className="w-full my-4 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#fff7d9] to-[#fef4d0] border border-[#f0dfa7] shadow-sm flex items-center gap-3 sm:gap-4 animate-fadeIn">
      {/* Icon */}
      <span className="w-9 h-9 rounded-xl bg-[#f8dd8b] text-[#785700] grid place-items-center flex-shrink-0">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </span>

      {/* Copy */}
      <div className="flex-1 min-w-0">
        <b className="block text-xs sm:text-sm font-bold text-[#715300] leading-tight">
          Akunmu belum terverifikasi KTP
        </b>
        <p className="text-[11px] text-[#8d742f] mt-0.5 leading-normal">
          Verifikasi identitas untuk meningkatkan limit saldo dan transaksi hingga <b>Rp20.000.000</b>.
        </p>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={onVerifyClick}
        className="px-3.5 py-2 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-sm flex-shrink-0 whitespace-nowrap active:scale-95"
      >
        Verifikasi sekarang →
      </button>
    </div>
  );
};

export default KycReminderStrip;
